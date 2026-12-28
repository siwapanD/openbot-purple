import type { Dirent } from "node:fs";
import { mkdir, open, readdir, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import {
  type SavedSharedNote,
  type SaveSharedNoteInput,
  SHARED_NOTE_BODY_LENGTH,
  SHARED_NOTE_LINK_LENGTH,
  SHARED_NOTE_LINKS_LIMIT,
  SHARED_NOTES_DIRECTORY,
  SHARED_NOTES_LIMIT,
  type SharedNote,
  type SharedNoteContent,
  type SharedNotesSnapshot,
} from "@openbot/contracts/ipc";
import { sharedNoteLinks, sharedNotePath } from "@openbot/contracts/shared-note-links";
import { sourceText } from "@openbot/i18n/source";
import { Effect, Semaphore } from "effect";
import { writeFileAtomically } from "./atomic-json-file";
import { type AttachmentOperationError, attachmentCall, attachmentFailure } from "./attachment-effects";
import { isWithin, resolveSharedFile, WorkspacePathRefused } from "./workspace-paths";

const READ_BYTES = SHARED_NOTE_BODY_LENGTH * 4;
const LIST_BYTES = 1024 * 1024;
const FOLDER_DEPTH_LIMIT = 8;
const FILES_READ_AT_ONCE = 16;
const FILES_SCANNED_LIMIT = 5_000;

interface NoteFile {
  path: string;
  file: string;
  modified: number;
  size: number;
}

export class SharedNotes {
  readonly #sharedRoot: string;
  readonly #saves = Semaphore.makeUnsafe(1);
  #links = new Map<string, { modified: number; size: number; links: string[] }>();

  constructor(sharedRoot: string) {
    this.#sharedRoot = sharedRoot;
  }

  readonly list = Effect.fn("SharedNotes.list")(function* (
    this: SharedNotes,
  ): Effect.fn.Return<SharedNotesSnapshot, AttachmentOperationError> {
    const root = yield* this.#root();
    const { files, whole } = yield* attachmentCall(() => noteFiles(root));
    files.sort((left, right) => right.modified - left.modified);
    const shown = files.slice(0, SHARED_NOTES_LIMIT);
    const notes = yield* Effect.forEach(shown, (file) => this.#note(file), { concurrency: FILES_READ_AT_ONCE });
    const kept = new Set(shown.map(({ path }) => path));
    for (const path of this.#links.keys()) if (!kept.has(path)) this.#links.delete(path);
    const listed = withinListSize(notes.filter((note) => note !== null));
    return { notes: listed.notes, truncated: !whole || !listed.whole || files.length > shown.length };
  }).bind(this);

  readonly read = Effect.fn("SharedNotes.read")(function* (
    this: SharedNotes,
    path: string,
  ): Effect.fn.Return<SharedNoteContent, AttachmentOperationError> {
    const file = yield* this.#file(path);
    const { text, whole } = yield* attachmentCall(() => readText(file)).pipe(Effect.catch(() => noteMissing()));
    return {
      path,
      body: text.slice(0, SHARED_NOTE_BODY_LENGTH),
      truncated: !whole || text.length > SHARED_NOTE_BODY_LENGTH,
    };
  }).bind(this);

  save(input: SaveSharedNoteInput): Effect.Effect<SavedSharedNote, AttachmentOperationError> {
    return this.#saves.withPermit(input.expectedUpdatedAt === null ? this.#create(input) : this.#replace(input));
  }

  readonly #create = Effect.fn("SharedNotes.create")(function* (
    this: SharedNotes,
    { path, body }: SaveSharedNoteInput,
  ): Effect.fn.Return<SavedSharedNote, AttachmentOperationError> {
    if (sharedNotePath(path) !== path) return yield* noteRefused("not-file", "error.backend.sharedNoteName");
    const file = join(yield* this.#root(), path);
    yield* attachmentCall(() => createText(file, body)).pipe(
      Effect.catch((error) =>
        isExisting(error.cause) ? noteRefused("changed", "error.backend.sharedNoteExists") : Effect.fail(error),
      ),
    );
    return yield* savedNote(path, file);
  }).bind(this);

  readonly #replace = Effect.fn("SharedNotes.replace")(function* (
    this: SharedNotes,
    { path, body, expectedUpdatedAt }: SaveSharedNoteInput,
  ): Effect.fn.Return<SavedSharedNote, AttachmentOperationError> {
    const file = yield* this.#file(path);
    const current = yield* attachmentCall(() => stat(file));
    const { text, whole } = yield* attachmentCall(() => readText(file));
    if (
      !whole ||
      text.length > SHARED_NOTE_BODY_LENGTH ||
      new Date(current.mtimeMs).toISOString() !== expectedUpdatedAt
    )
      return yield* noteRefused("changed", "error.backend.sharedNoteChanged");
    yield* writeFileAtomically(file, body).pipe(Effect.mapError(({ cause }) => attachmentFailure(cause)));
    return yield* savedNote(path, file);
  }).bind(this);

  readonly #file = Effect.fn("SharedNotes.file")(function* (
    this: SharedNotes,
    path: string,
  ): Effect.fn.Return<string, AttachmentOperationError> {
    const root = yield* this.#root();
    if (!isNotePath(path)) return yield* noteMissing();
    const file = yield* resolveSharedFile(this.#sharedRoot, join(root, ...path.split("/"))).pipe(
      Effect.catch(() => noteMissing()),
    );
    if (!isWithin(root, file.path) || !isNotePath(notePath(root, file.path))) return yield* noteMissing();
    return file.path;
  }).bind(this);

  readonly #root = Effect.fn("SharedNotes.root")(function* (
    this: SharedNotes,
  ): Effect.fn.Return<string, AttachmentOperationError> {
    const directory = join(this.#sharedRoot, SHARED_NOTES_DIRECTORY);
    yield* attachmentCall(() => mkdir(directory, { recursive: true, mode: 0o700 }));
    return (yield* resolveSharedFile(this.#sharedRoot, directory, { allowDirectory: true })).path;
  }).bind(this);

  readonly #note = Effect.fn("SharedNotes.note")(function* (
    this: SharedNotes,
    { path, file, modified, size }: NoteFile,
  ): Effect.fn.Return<SharedNote | null> {
    const updatedAt = new Date(modified).toISOString();
    const known = this.#links.get(path);
    if (known?.modified === modified && known.size === size) return { path, updatedAt, links: known.links };
    const read = yield* attachmentCall(() => readText(file)).pipe(Effect.catch(() => Effect.succeed(null)));
    if (!read) return null;
    const links = sharedNoteLinks(read.text)
      .filter((link) => link.length <= SHARED_NOTE_LINK_LENGTH)
      .slice(0, SHARED_NOTE_LINKS_LIMIT);
    this.#links.set(path, { modified, size, links });
    return { path, updatedAt, links };
  }).bind(this);
}

function withinListSize(notes: SharedNote[]): { notes: SharedNote[]; whole: boolean } {
  let bytes = 0;
  const end = notes.findIndex((note) => {
    bytes += Buffer.byteLength(JSON.stringify(note)) + 1;
    return bytes > LIST_BYTES;
  });
  return end === -1 ? { notes, whole: true } : { notes: notes.slice(0, end), whole: false };
}

function noteRefused(
  reason: WorkspacePathRefused["reason"],
  text: Extract<Parameters<typeof sourceText>[0], `error.backend.sharedNote${string}`>,
) {
  return Effect.fail(attachmentFailure(new WorkspacePathRefused(reason, sourceText(text))));
}

function noteMissing() {
  return noteRefused("missing", "error.backend.sharedNoteMissing");
}

function savedNote(path: string, file: string): Effect.Effect<SavedSharedNote, AttachmentOperationError> {
  return attachmentCall(async () => ({ path, updatedAt: new Date((await stat(file)).mtimeMs).toISOString() }));
}

function isExisting(cause: unknown): boolean {
  return cause instanceof Error && "code" in cause && cause.code === "EEXIST";
}

async function createText(file: string, body: string): Promise<void> {
  const handle = await open(file, "wx", 0o600);
  try {
    await handle.writeFile(body);
    await handle.sync();
  } finally {
    await handle.close();
  }
}

function notePath(root: string, file: string): string {
  return relative(root, file).split(sep).join("/");
}

function isNotePath(path: string): boolean {
  return (
    path.length <= INPUT_LIMITS.path &&
    isNoteName(path) &&
    !/[\0\\]/u.test(path) &&
    path.split("/").every((part) => part !== "" && !part.startsWith("."))
  );
}

function isNoteName(name: string): boolean {
  return /\.md$/iu.test(name);
}

async function noteFiles(root: string): Promise<{ files: NoteFile[]; whole: boolean }> {
  const files: NoteFile[] = [];
  let folders = [root];
  let scanned = 0;
  for (let depth = 0; depth <= FOLDER_DEPTH_LIMIT && folders.length > 0; depth++) {
    const next: string[] = [];
    for (const folder of folders) {
      for (const entry of await entriesOf(folder)) {
        if (entry.name.startsWith(".")) continue;
        if (++scanned > FILES_SCANNED_LIMIT) return { files, whole: false };
        const file = join(folder, entry.name);
        if (entry.isDirectory()) next.push(file);
        else if (entry.isFile() && isNotePath(notePath(root, file))) {
          const details = await stat(file).catch(() => null);
          if (details) files.push({ path: notePath(root, file), file, modified: details.mtimeMs, size: details.size });
        }
      }
    }
    folders = next;
  }
  return { files, whole: folders.length === 0 };
}

async function entriesOf(folder: string): Promise<Dirent[]> {
  return readdir(folder, { withFileTypes: true }).catch(() => []);
}

async function readText(file: string): Promise<{ text: string; whole: boolean }> {
  const handle = await open(file, "r");
  try {
    const buffer = Buffer.alloc(Math.min(READ_BYTES, (await handle.stat()).size));
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    const { size } = await handle.stat();
    return {
      text: buffer
        .subarray(0, bytesRead)
        .toString("utf8")
        .replace(/^\uFEFF/u, ""),
      whole: bytesRead >= size,
    };
  } finally {
    await handle.close();
  }
}
