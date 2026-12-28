import { SHARED_NOTE_BODY_LENGTH } from "@openbot/contracts/ipc";
import { sharedNoteTitle } from "@openbot/contracts/shared-note-links";
import { Button, Input, Textarea } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createUniqueId, Show } from "solid-js";

export interface SharedNoteDraft {
  path: string | null;
  name: string;
  body: string;
  expectedUpdatedAt: string | null;
  saving: boolean;
  error: string | null;
}

export interface SharedNoteEditing {
  draft: SharedNoteDraft | null;
  onCreate: () => void;
  onEdit: () => void;
  onChange: (change: { name?: string; body?: string }) => void;
  onCancel: () => void;
  onSave: () => void;
}

export function SharedNoteEditor(props: { draft: SharedNoteDraft; editing: SharedNoteEditing }) {
  const { t } = useText();
  const hintId = createUniqueId();
  const errorId = createUniqueId();
  const label = () => (props.draft.path ? sharedNoteTitle(props.draft.path) : t("conversation.notes.new"));
  return (
    <form
      class="shared-notes-reader shared-notes-editor"
      aria-label={label()}
      onSubmit={(event) => {
        event.preventDefault();
        props.editing.onSave();
      }}
      onKeyDown={(event) => {
        if (event.isComposing || !(event.metaKey || event.ctrlKey)) return;
        if (event.key !== "s" && event.key !== "Enter") return;
        event.preventDefault();
        props.editing.onSave();
      }}
    >
      <Show when={props.draft.path === null} fallback={<h3 dir="auto">{label()}</h3>}>
        <Input
          autofocus
          value={props.draft.name}
          placeholder={t("conversation.notes.name")}
          aria-label={t("conversation.notes.name")}
          dir="auto"
          disabled={props.draft.saving}
          onValueChange={(name) => props.editing.onChange({ name })}
        />
      </Show>
      <Textarea
        class="shared-notes-editor-body"
        value={props.draft.body}
        aria-label={t("conversation.notes.body")}
        aria-describedby={props.draft.error ? `${hintId} ${errorId}` : hintId}
        dir="auto"
        maxlength={SHARED_NOTE_BODY_LENGTH}
        disabled={props.draft.saving}
        onValueChange={(body) => props.editing.onChange({ body })}
      />
      <p id={hintId} class="shared-notes-status">
        {t("conversation.notes.linkHint")}
      </p>
      <Show when={props.draft.error}>
        <p id={errorId} class="shared-notes-status shared-notes-error" role="alert">
          {props.draft.error}
        </p>
      </Show>
      <div class="shared-notes-editor-actions">
        <Button type="submit" size="sm" disabled={props.draft.saving}>
          {props.draft.saving ? t("common.saving") : t("common.save")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={props.draft.saving}
          onClick={() => props.editing.onCancel()}
        >
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
