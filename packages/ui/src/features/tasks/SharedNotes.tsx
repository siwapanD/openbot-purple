import type { SharedNote, SharedNoteContent, SharedNotesSnapshot } from "@openbot/contracts/ipc";
import { findSharedNote, replaceSharedNoteLinks, sharedNoteTitle } from "@openbot/contracts/shared-note-links";
import { ArrowLeft, Button, FileText, FolderOpen, IconButton, Input } from "@openbot/ui";
import type { AgentProfile } from "@openbot/ui/data";
import { MarkdownMessageText } from "@openbot/ui/features/conversation/MarkdownMessageText";
import { useText } from "@openbot/ui/text";
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js";

const NOTE_LINK_ROOT = "~/OpenBot/Shared/Notes/";
const NOTES_FOLDER = /^.*(?:^|\/)Shared\/Notes\//u;

interface SharedNotesProps {
  snapshot: SharedNotesSnapshot | null;
  error: string | null;
  selectedPath: string | null;
  content: SharedNoteContent | null;
  contentError: string | null;
  agents: AgentProfile[];
  onSelect: (path: string | null) => void;
  onOpenLink: (url: string) => void;
  onOpenFolder?: (() => void) | undefined;
}

export function SharedNotes(props: SharedNotesProps) {
  const { t } = useText();
  const notes = () => props.snapshot?.notes ?? [];
  return (
    <Show
      when={props.snapshot}
      fallback={
        <p class="shared-notes-status" role="status">
          {props.error ?? t("common.loading")}
        </p>
      }
    >
      <Show when={notes().length > 0} fallback={<SharedNotesEmpty onOpenFolder={props.onOpenFolder} />}>
        <div class="shared-notes" data-reading={props.selectedPath ? "" : undefined}>
          <SharedNotesList {...props} />
          <SharedNoteReader {...props} />
        </div>
      </Show>
    </Show>
  );
}

function SharedNotesEmpty(props: { onOpenFolder?: (() => void) | undefined }) {
  const { t } = useText();
  return (
    <div class="shared-notes-empty">
      <FileText aria-hidden="true" />
      <h3>{t("conversation.notes.empty.title")}</h3>
      <p>{t("conversation.notes.empty.text")}</p>
      <OpenFolderButton onOpenFolder={props.onOpenFolder} />
    </div>
  );
}

function OpenFolderButton(props: { onOpenFolder?: (() => void) | undefined }) {
  const { t } = useText();
  return (
    <Show when={props.onOpenFolder}>
      {(open) => (
        <Button type="button" variant="ghost" size="sm" onClick={() => open()()}>
          <FolderOpen aria-hidden="true" />
          {t("conversation.notes.openFolder")}
        </Button>
      )}
    </Show>
  );
}

function SharedNotesList(props: SharedNotesProps) {
  const { t } = useText();
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() => {
    const wanted = query().trim().normalize("NFC").toLowerCase();
    const notes = props.snapshot?.notes ?? [];
    return wanted ? notes.filter((note) => note.path.normalize("NFC").toLowerCase().includes(wanted)) : notes;
  });
  return (
    <section class="shared-notes-list" aria-label={t("conversation.notes.title")}>
      <Input
        type="search"
        value={query()}
        placeholder={t("conversation.notes.search")}
        aria-label={t("conversation.notes.search")}
        onInput={(event) => setQuery(event.currentTarget.value)}
      />
      <Show when={props.error}>
        <p class="shared-notes-status" role="alert">
          {props.error}
        </p>
      </Show>
      <Show
        when={shown().length > 0}
        fallback={
          <p class="shared-notes-status" role="status">
            {t("conversation.notes.noMatch")}
          </p>
        }
      >
        <ul>
          <For each={shown()} keyed={(note) => note.path}>
            {(note) => (
              <li>
                <NoteRow
                  note={note()}
                  selected={props.selectedPath === note().path}
                  onOpen={() => props.onSelect(note().path)}
                />
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={props.snapshot?.truncated}>
        <p class="shared-notes-status">{t("conversation.notes.truncated")}</p>
      </Show>
      <OpenFolderButton onOpenFolder={props.onOpenFolder} />
    </section>
  );
}

function NoteRow(props: { note: SharedNote; selected?: boolean; onOpen: () => void }) {
  const { format } = useText();
  const folder = () => props.note.path.split("/").slice(0, -1).join(" / ");
  const changed = () => format.date(new Date(props.note.updatedAt), { day: "numeric", month: "short" });
  return (
    <Button
      type="button"
      variant="ghost"
      class="shared-notes-row"
      aria-current={props.selected ? "true" : undefined}
      onClick={() => props.onOpen()}
    >
      <span class="shared-notes-row-title" dir="auto">
        {sharedNoteTitle(props.note.path)}
      </span>
      <span class="shared-notes-row-meta">
        <time datetime={props.note.updatedAt}>{changed()}</time>
        <span dir="auto">{folder()}</span>
      </span>
    </Button>
  );
}

function SharedNoteReader(props: SharedNotesProps) {
  const { t } = useText();
  const titleId = createUniqueId();
  const backlinksId = createUniqueId();
  const notes = () => props.snapshot?.notes ?? [];
  const content = () => (props.content?.path === props.selectedPath ? props.content : null);
  const body = createMemo(() =>
    replaceSharedNoteLinks(content()?.body ?? "", (target, label) => linked(target, label)),
  );
  const backlinks = createMemo(() => {
    const path = props.selectedPath;
    if (!path) return [];
    return notes().filter(
      (note) => note.path !== path && note.links.some((link) => findSharedNote(notes(), link)?.path === path),
    );
  });
  function linked(target: string, label: string): string {
    const note = findSharedNote(notes(), target);
    const text = label.replace(/[\\`*_[\]<>]/gu, "\\$&");
    return note ? `[${text}](<${NOTE_LINK_ROOT}${encodeURI(note.path)}>)` : text;
  }
  function open(path: string): void {
    const note = findSharedNote(notes(), decoded(path.replaceAll("\\", "/").replace(NOTES_FOLDER, "")));
    if (note) props.onSelect(note.path);
  }
  return (
    <Show
      when={props.selectedPath}
      fallback={<p class="shared-notes-reader shared-notes-status">{t("conversation.notes.choose")}</p>}
    >
      {(path) => (
        <article class="shared-notes-reader" aria-labelledby={titleId}>
          <header class="shared-notes-reader-header">
            <IconButton
              class="shared-notes-back"
              variant="ghost"
              label={t("common.back")}
              onClick={() => props.onSelect(null)}
            >
              <ArrowLeft />
            </IconButton>
            <h3 id={titleId} dir="auto">
              {sharedNoteTitle(path())}
            </h3>
          </header>
          <Show
            when={content()}
            fallback={
              <p class="shared-notes-status" role="status">
                {props.contentError ?? t("common.loading")}
              </p>
            }
          >
            {(shown) => (
              <>
                <div class="message-markdown">
                  <MarkdownMessageText
                    document
                    imagesAsLinks
                    body={body()}
                    agents={props.agents}
                    attachments={[]}
                    citations={[]}
                    showCitationFooter={false}
                    onSelectAgent={() => undefined}
                    onOpenLink={props.onOpenLink}
                    onOpenSharedFile={open}
                    onOpenWorkspaceFile={open}
                    remoteContent={false}
                  />
                </div>
                <Show when={shown().truncated}>
                  <p class="shared-notes-status">{t("conversation.notes.cut")}</p>
                </Show>
              </>
            )}
          </Show>
          <Show when={backlinks().length > 0}>
            <section class="shared-notes-backlinks" aria-labelledby={backlinksId}>
              <h4 id={backlinksId}>{t("conversation.notes.backlinks")}</h4>
              <ul>
                <For each={backlinks()} keyed={(note) => note.path}>
                  {(note) => (
                    <li>
                      <NoteRow note={note()} onOpen={() => props.onSelect(note().path)} />
                    </li>
                  )}
                </For>
              </ul>
            </section>
          </Show>
        </article>
      )}
    </Show>
  );
}

function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}
