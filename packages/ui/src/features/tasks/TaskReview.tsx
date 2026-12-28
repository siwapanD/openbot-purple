import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import { Button, Check, Textarea, Undo2 } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createStore, Show } from "solid-js";

export function TaskReview(props: {
  titleId: string;
  onPass: () => Promise<boolean>;
  onRevise: (feedback: string) => Promise<boolean>;
}) {
  const { t } = useText();
  const [review, setReview] = createStore({ revising: false, feedback: "", busy: false });
  let form: HTMLFormElement | undefined;
  const run = async (action: () => Promise<boolean>) => {
    if (review.busy) return;
    setReview((draft) => {
      draft.busy = true;
    });
    const done = await action();
    setReview((draft) => {
      draft.busy = false;
      if (!done) return;
      draft.revising = false;
      draft.feedback = "";
    });
  };
  const revise = (revising: boolean) =>
    setReview((draft) => {
      draft.revising = revising;
    });
  const send = () => {
    const feedback = review.feedback.trim();
    if (feedback) void run(() => props.onRevise(feedback));
  };
  return (
    <Show
      when={review.revising}
      fallback={
        <div class="tasks-card-actions">
          <Button
            type="button"
            size="sm"
            aria-describedby={props.titleId}
            disabled={review.busy}
            onClick={() => void run(props.onPass)}
          >
            <Check aria-hidden="true" />
            {t("conversation.tasks.review.pass")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-describedby={props.titleId}
            disabled={review.busy}
            onClick={() => revise(true)}
          >
            <Undo2 aria-hidden="true" />
            {t("conversation.tasks.review.revise")}
          </Button>
        </div>
      }
    >
      <form
        ref={(element) => {
          form = element;
        }}
        class="tasks-card-feedback"
        aria-describedby={props.titleId}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        onKeyDown={(event) => {
          if (event.isComposing) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            revise(false);
          }
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            form?.requestSubmit();
          }
        }}
      >
        <Textarea
          ref={(element: HTMLTextAreaElement) => {
            queueMicrotask(() => element.focus());
          }}
          rows={3}
          maxlength={INPUT_LIMITS.messageText}
          aria-label={t("conversation.tasks.review.feedback")}
          placeholder={t("conversation.tasks.review.feedback")}
          value={review.feedback}
          disabled={review.busy}
          onValueChange={(feedback) =>
            setReview((draft) => {
              draft.feedback = feedback;
            })
          }
        />
        <div class="tasks-card-actions">
          <Button type="submit" size="sm" disabled={review.busy || review.feedback.trim() === ""}>
            {t("conversation.tasks.review.send")}
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled={review.busy} onClick={() => revise(false)}>
            {t("common.cancel")}
          </Button>
        </div>
      </form>
    </Show>
  );
}
