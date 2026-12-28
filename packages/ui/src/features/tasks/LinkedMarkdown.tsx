import type { SharedNote } from "@openbot/contracts/ipc";
import { replaceSharedNoteLinks, sharedNoteFinder } from "@openbot/contracts/shared-note-links";
import type { AgentProfile } from "@openbot/ui/data";
import { MarkdownMessageText } from "@openbot/ui/features/conversation/MarkdownMessageText";
import { createMemo } from "solid-js";

const NOTE_LINK_ROOT = "~/OpenBot/Shared/Notes/";
const NOTES_FOLDER = /^.*(?:^|\/)Shared\/Notes\//u;

export function LinkedMarkdown(props: {
  body: string;
  notes: readonly SharedNote[];
  agents: AgentProfile[];
  onOpenNote: (path: string) => void;
  onOpenLink: (url: string) => void;
  onOpenFile?: (() => void) | undefined;
}) {
  const find = createMemo(() => sharedNoteFinder(props.notes));
  const body = createMemo(() => replaceSharedNoteLinks(props.body, (target, label) => linked(target, label)));
  function linked(target: string, label: string): string {
    const note = find()(target);
    const text = label.replace(/[\\`*_[\]<>]/gu, "\\$&");
    return note ? `[${text}](<${NOTE_LINK_ROOT}${encodeURI(note.path)}>)` : text;
  }
  function open(path: string): void {
    const note = find()(decoded(path.replaceAll("\\", "/").replace(NOTES_FOLDER, "")));
    if (note) props.onOpenNote(note.path);
    else props.onOpenFile?.();
  }
  return (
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
  );
}

function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}
