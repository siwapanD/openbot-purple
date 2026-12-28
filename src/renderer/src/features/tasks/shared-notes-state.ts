import type { SharedNoteContent, SharedNotesSnapshot } from "@openbot/contracts/ipc";
import { currentText } from "@openbot/ui/text";
import { createEffect, createSignal, onCleanup } from "solid-js";

export interface SharedNotesSource {
  available: () => boolean;
  list: (serverId: string) => Promise<SharedNotesSnapshot>;
  read: (path: string, serverId: string) => Promise<SharedNoteContent>;
  openFolder?: (() => void) | undefined;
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
  const [content, setContent] = createSignal<SharedNoteContent | null>(null);
  const [contentError, setContentError] = createSignal<string | null>(null);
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

  async function read(source: SharedNotesSource, path: string, serverId: string): Promise<void> {
    const request = ++readRequest;
    const current = () => !disposed && request === readRequest;
    try {
      const next = await source.read(path, serverId);
      if (!current()) return;
      setContent(next);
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
    ({ source, path, serverId }) => {
      if (source && path) void read(source, path, serverId);
    },
  );

  onCleanup(() => {
    disposed = true;
  });

  return {
    available,
    shown,
    setOpen,
    snapshot,
    error,
    selectedPath,
    select: (path: string | null) => {
      setContentError(null);
      setSelectedPath(path);
    },
    content,
    contentError,
  };
}
