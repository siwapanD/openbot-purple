import { SHARED_NOTE_BODY_LENGTH } from "@openbot/contracts/ipc";
import { sharedNotePath, sharedNoteTitle } from "@openbot/contracts/shared-note-links";
import { useQueryClient } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useQueryScope } from "@/features/auth/context/mobile-session-context";
import { useSharedNote, useSharedNotes } from "@/features/notes/model/use-shared-notes";
import { useMobileWorkspaceActions } from "@/features/workspace/context/mobile-workspace-context";
import { queryKeys } from "@/features/workspace/model/query-keys";
import { SaveError } from "@/shared/components/save-error";
import { SheetCloseAction } from "@/shared/components/sheet-close-action";
import { SheetFormField } from "@/shared/components/sheet-form-field";
import { SheetSaveAction } from "@/shared/components/sheet-save-action";
import { SheetScrollView } from "@/shared/components/sheet-scroll-view";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import { useDiscardGuard } from "@/shared/lib/use-discard-guard";

interface Draft {
  body: string;
  updatedAt: string | null;
}

export function SharedNoteEditScreen() {
  const { t, errorMessage } = useText();
  const { serverId, path = "" } = useLocalSearchParams<{ serverId: string; path?: string }>();
  const queryScope = useQueryScope();
  const queryClient = useQueryClient();
  const { saveSharedNote } = useMobileWorkspaceActions();
  const { notes, writable, list } = useSharedNotes(serverId);
  const note = useSharedNote(serverId, path);
  const [opened] = useState(() => Date.now());
  const [initial, setInitial] = useState<Draft | null>(path ? null : { body: "", updatedAt: null });
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const updatedAt = notes.find((entry) => entry.path === path)?.updatedAt;
  const fresh = note.dataUpdatedAt >= opened && list.dataUpdatedAt >= opened;
  const loaded = fresh && updatedAt && note.data?.truncated === false ? note.data.body : undefined;
  useEffect(() => {
    if (initial || loaded === undefined || !updatedAt) return;
    setInitial({ body: loaded, updatedAt });
    setBody(loaded);
  }, [initial, loaded, updatedAt]);
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCause, setErrorCause] = useState<unknown>();
  const pending = useRef(false);
  const target = path || sharedNotePath(name);
  const dirty = initial !== null && (body !== initial.body || name.trim() !== "");
  const canSave = writable && target !== null && target !== "" && body.trim() !== "" && !finished;
  useDiscardGuard(!finished && (dirty || saving), { busy: () => pending.current });
  useEffect(() => {
    if (finished) router.back();
  }, [finished]);

  async function save() {
    if (!canSave || !dirty || !initial || !target || pending.current) return;
    pending.current = true;
    setSaving(true);
    setError(null);
    try {
      await saveSharedNote({ path: target, body, expectedUpdatedAt: initial.updatedAt }, serverId);
      await queryClient.invalidateQueries({ queryKey: queryKeys.sharedNotes(queryScope, serverId) });
      void haptics.notification("success");
      setFinished(true);
    } catch (cause) {
      void haptics.notification("error");
      setError(errorMessage(cause, t("mobile.notes.error.save")));
      setErrorCause(cause);
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <SheetScrollView
      className="bg-sheet"
      contentContainerClassName="gap-5 px-5 pb-safe-offset-5 pt-5"
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: path ? sharedNoteTitle(path) : t("mobile.notes.new") }} />
      <SheetCloseAction
        disabled={saving}
        onPress={() => {
          void haptics.impact("soft");
          router.back();
        }}
      />
      <SheetSaveAction dirty={dirty} canSave={canSave} pending={saving} onSave={() => void save()} />
      {path ? null : (
        <SheetFormField
          label={t("mobile.notes.name")}
          value={name}
          onChangeText={setName}
          editable={!saving}
          autoFocus
          error={name.trim() !== "" && target === null ? t("error.backend.sharedNoteName") : undefined}
        />
      )}
      <SheetFormField
        label={t("mobile.notes.body")}
        hint={t("mobile.notes.linkHint")}
        value={body}
        onChangeText={setBody}
        editable={!saving && initial !== null}
        maxLength={SHARED_NOTE_BODY_LENGTH}
        multiline
        tall
      />
      <SaveError
        error={error ?? (note.isError || (path && list.isError) ? t("mobile.notes.error.read") : null)}
        cause={errorCause ?? note.error ?? list.error}
      />
    </SheetScrollView>
  );
}
