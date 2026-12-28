import type {
  SavedSharedNote,
  SaveSharedNoteInput,
  SharedNoteContent,
  SharedNotesSnapshot,
} from "@openbot/contracts/ipc";
import { sharedNotePath } from "@openbot/contracts/shared-note-links";
import type { SharedNoteDraft } from "@openbot/ui/features/tasks/SharedNoteEditor";
import { currentText } from "@openbot/ui/text";
import { createEffect, createSignal, onCleanup } from "solid-js";

export interface SharedNotesSource {
  available: () => boolean;
  list: (serverId: string) => Promise<SharedNotesSnapshot>;
  read: (path: string, serverId: string) => Promise<SharedNoteContent>;
  writable: () => boolean;
  save: (note: SaveSharedNoteInput, serverId: string) => Promise<SavedSharedNote>;
  openFolder?: (() => void) | undefined;
}

interface OpenNote extends SharedNoteContent {
  updatedAt: string;
}

type Drafts = Readonly<Record<string, SharedNoteDraft>>;

const [drafts, setDrafts] = createSignal<Drafts>({});

const draftKey = (serverId: string, path: string | null) => JSON.stringify([serverId, path]);

function putDraft(key: string, draft: SharedNoteDraft): void {
  setDrafts((current) => ({ ...current, [key]: draft }));
}

function changeDraft(key: string, change: Partial<SharedNoteDraft>): void {
  setDrafts((current) => {
    const draft = current[key];
    return draft ? { ...current, [key]: { ...draft, ...change } } : current;
  });
}

function dropDraft(key: string): void {
  setDrafts(({ [key]: _dropped, ...rest }) => rest);
}

export function createSharedNotes(deps: {
  source: () => SharedNotesSource | undefined;
  serverId: () => string;
  focused: () => boolean;
}) {
  const [open, setOpen] = createSignal(false);
  const [snapshot, setSnapshot] = createSignal<SharedNotesSnapshot | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [selectedPath, setSelectedPath] = createSignal<string | null>(null);
  const [content, setContent] = createSignal<OpenNote | null>(null);
  const [contentError, setContentError] = createSignal<string | null>(null);
  const [creating, setCreating] = createSignal(false);
  let listRequest = 0;
  let readRequest = 0;
  let disposed = false;

  const available = () => deps.source()?.available() === true;
  const shown = () => open() && available();

  async function load(source: SharedNotesSource, serverId: string): Promise<void> {
    const request = ++listRequest;
    const current = () => !disposed && request === listRequest;
    try {
      const next = await source.list(serverId);
      if (!current()) return;
      setSnapshot(next);
      setError(null);
    } catch (failure) {
      const { t, errorMessage } = currentText();
      if (current()) setError(errorMessage(failure, t("conversation.notes.error.list")));
    }
  }

  async function read(source: SharedNotesSource, path: string, updatedAt: string, serverId: string): Promise<void> {
    const request = ++readRequest;
    const current = () => !disposed && request === readRequest;
    try {
      const next = await source.read(path, serverId);
      if (!current()) return;
      setContent({ ...next, updatedAt });
      setContentError(null);
    } catch (failure) {
      const { t, errorMessage } = currentText();
      if (!current()) return;
      setContent(null);
      setContentError(errorMessage(failure, t("conversation.notes.error.read")));
    }
  }

  createEffect(deps.serverId, () => {
    listRequest++;
    readRequest++;
    setSnapshot(null);
    setError(null);
    setSelectedPath(null);
    setContent(null);
    setContentError(null);
    setCreating(false);
  });

  createEffect(
    () => ({ source: shown() && deps.focused() ? deps.source() : undefined, serverId: deps.serverId() }),
    ({ source, serverId }) => {
      if (source) void load(source, serverId);
    },
  );

  createEffect(
    () => ({
      source: shown() && deps.focused() ? deps.source() : undefined,
      path: selectedPath(),
      serverId: deps.serverId(),
      listed: snapshot(),
    }),
    ({ source, path, serverId, listed }) => {
      const note = listed?.notes.find((candidate) => candidate.path === path);
      if (source && path) void read(source, path, note?.updatedAt ?? "", serverId);
    },
  );

  onCleanup(() => {
    disposed = true;
  });

  const currentKey = () => draftKey(deps.serverId(), creating() ? null : selectedPath());
  const draft = () => (creating() || selectedPath() ? (drafts()[currentKey()] ?? null) : null);

  function create(): void {
    const key = draftKey(deps.serverId(), null);
    if (!drafts()[key])
      putDraft(key, { path: null, name: "", body: "", expectedUpdatedAt: null, saving: false, error: null });
    setCreating(true);
  }

  function edit(): void {
    const note = content();
    if (!note || note.truncated || note.path !== selectedPath()) return;
    putDraft(currentKey(), {
      path: note.path,
      name: "",
      body: note.body,
      expectedUpdatedAt: note.updatedAt,
      saving: false,
      error: null,
    });
  }

  async function save(): Promise<void> {
    const source = deps.source();
    const serverId = deps.serverId();
    const key = currentKey();
    const note = draft();
    if (!source || !note || note.saving) return;
    const path = note.path ?? sharedNotePath(note.name);
    if (!path) {
      changeDraft(key, { error: currentText().t("error.backend.sharedNoteName") });
      return;
    }
    changeDraft(key, { saving: true, error: null });
    try {
      const saved = await source.save({ path, body: note.body, expectedUpdatedAt: note.expectedUpdatedAt }, serverId);
      const shownHere = !disposed && deps.serverId() === serverId && currentKey() === key;
      dropDraft(key);
      if (disposed || deps.serverId() !== serverId) return;
      if (shownHere) {
        readRequest++;
        setCreating(false);
        setContent({ path: saved.path, body: note.body, truncated: false, updatedAt: saved.updatedAt });
        setSelectedPath(saved.path);
      }
      await load(source, serverId);
    } catch (failure) {
      const { t, errorMessage } = currentText();
      changeDraft(key, { saving: false, error: errorMessage(failure, t("conversation.notes.error.save")) });
    }
  }

  return {
    available,
    shown,
    setOpen,
    snapshot,
    error,
    selectedPath,
    select: (path: string | null) => {
      setContentError(null);
      setCreating(false);
      setSelectedPath(path);
    },
    editing: () =>
      deps.source()?.writable()
        ? {
            draft: draft(),
            onCreate: create,
            onEdit: edit,
            onChange: (change: { name?: string; body?: string }) =>
              changeDraft(currentKey(), { ...change, error: null }),
            onCancel: () => {
              dropDraft(currentKey());
              setCreating(false);
            },
            onSave: () => void save(),
          }
        : undefined,
    content,
    contentError,
  };
}
