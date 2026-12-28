import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import type { AgentTask, DraftAttachment } from "@openbot/contracts/ipc";
import type { AppTextKey } from "@openbot/i18n";
import {
  plainTaskTitle,
  type TasksSectionId,
  taskNeedsYou,
  taskSections,
  taskTone,
} from "@openbot/team-client/agent-tasks";
import { ArrowUp, Button, Check, LoaderCircle, Mic, SlidingTabs, Textarea, Undo2, X } from "@openbot/ui";
import { PanelResizer } from "@openbot/ui/components/PanelResizer";
import type { AgentProfile } from "@openbot/ui/data";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { AgentSearchSelect, agentOf } from "@openbot/ui/features/agents/AgentSearchSelect";
import { AgentTaskMark, type AgentTaskWait, agentTaskStatus } from "@openbot/ui/features/conversation/AgentTasks";
import {
  ComposerAttachmentRow,
  type ComposerPendingImage,
} from "@openbot/ui/features/conversation/ComposerAttachmentRow";
import {
  ComposerEditor,
  type ComposerPasteResult,
  type ComposerSelection,
} from "@openbot/ui/features/conversation/ComposerEditor";
import { ComposerNotice } from "@openbot/ui/features/conversation/ComposerNotice";
import { ComposerStackCard } from "@openbot/ui/features/conversation/ComposerStackCard";
import type { SendShortcut } from "@openbot/ui/features/conversation/send-shortcut";
import {
  type VoicePhase,
  VoiceRecordingMorph,
  voiceButtonLabel,
} from "@openbot/ui/features/conversation/VoiceRecordingMorph";
import { PageHeader, type PageHeaderFrame } from "@openbot/ui/features/window/PageHeader";
import { useText } from "@openbot/ui/text";
import { prefersReducedMotion } from "@openbot/ui/utils";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createStore,
  createUniqueId,
  For,
  onCleanup,
  onSettled,
  Show,
  untrack,
} from "solid-js";
import { createComposerRowsResize } from "../conversation/createComposerRowsResize";
import { TasksEmptyBoard, TasksEmptyPitch } from "./TasksEmpty";

export interface TasksVoice {
  phase: VoicePhase;
  levels: readonly number[];
  elapsedSeconds: number;
  liveText: string;
  modelProgress: number | null;
  onStart: () => void;
  onCancel: () => void;
  onFinish: () => void;
  blocked?: boolean | undefined;
}

interface TasksTook {
  task: AgentTask;
  pending: boolean;
}

interface TasksPageProps {
  hostName: string;
  onBack?: (() => void) | undefined;
  frame?: PageHeaderFrame | undefined;
  agents: AgentProfile[];
  tasks: readonly AgentTask[];
  loaded?: boolean | undefined;
  notes?: JSX.Element;
  notesOpen?: boolean | undefined;
  onNotesOpenChange?: ((open: boolean) => void) | undefined;
  agentId: string;
  onAgentChange: (agentId: string) => void;
  draft: string;
  onDraftChange: (text: string) => void;
  files?: readonly DraftAttachment[] | undefined;
  rowFiles?: readonly DraftAttachment[] | undefined;
  pendingImages?: readonly ComposerPendingImage[] | undefined;
  onRemoveFile?: ((attachment: DraftAttachment) => void) | undefined;
  onPasteFiles?:
    | ((files: File[], selection: ComposerSelection, text?: string) => Promise<ComposerPasteResult | undefined>)
    | undefined;
  focusRequest: number;
  startError: string | null;
  onDismissStartError: () => void;
  onStart: () => void;
  voice?: TasksVoice | undefined;
  took: TasksTook | null;
  onTookAgentChange: (agentId: string) => void;
  onUndo: () => void;
  onOpenTook: () => void;
  onDismissTook: () => void;
  selectedId: string | null;
  onSelect: (taskId: string | null) => void;
  onPass: (task: AgentTask) => Promise<boolean>;
  onRevise: (task: AgentTask, feedback: string) => Promise<boolean>;
  panel: (taskId: string) => JSX.Element;
  sideWidth: number;
  onSideResize: (width: number) => void;
  onSideResizeEnd: (width: number) => void;
  waitOf?: ((task: AgentTask) => AgentTaskWait) | undefined;
  sendShortcut?: SendShortcut | undefined;
  macWindowControls?: boolean | undefined;
}

function TasksComposer(props: TasksPageProps) {
  const { t } = useText();
  const phase = (): VoicePhase => props.voice?.phase ?? "idle";
  const busy = () => phase() === "requesting" || phase() === "preparing" || phase() === "transcribing";
  const draftRows = createComposerRowsResize();
  const hasRow = () => (props.rowFiles?.length ?? 0) > 0 || (props.pendingImages?.length ?? 0) > 0;
  const canStart = () =>
    phase() === "recording" ||
    (phase() === "idle" && (plainTaskTitle(props.draft) !== "" || (props.files?.length ?? 0) > 0));
  const start = () => {
    if (canStart()) props.onStart();
  };
  const send = () => (
    <Button
      type="submit"
      variant="ghost"
      class="voice-button"
      aria-label={phase() === "recording" ? t("composer.send.voice") : t("conversation.tasks.page.start")}
      disabled={!canStart()}
    >
      <ArrowUp aria-hidden="true" />
    </Button>
  );
  return (
    <div class="composer-wrap tasks-page-composer">
      <div class="composer-stack">
        <ComposerStackCard when={props.startError}>
          {(body) => (
            <ComposerNotice
              tone="danger"
              title={t("conversation.tasks.error.start")}
              body={body()}
              onDismiss={props.onDismissStartError}
            />
          )}
        </ComposerStackCard>
      </div>
      <form
        ref={draftRows.form}
        class="composer"
        data-compact={hasRow() ? undefined : ""}
        data-has-attachments={hasRow() ? "" : undefined}
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
      >
        <ComposerAttachmentRow
          attachments={props.rowFiles ?? []}
          pending={props.pendingImages}
          removeDisabled={phase() === "transcribing"}
          onRemove={(attachment) => props.onRemoveFile?.(attachment)}
          macWindowControls={props.macWindowControls}
        />
        <div class="composer-input-label" ref={draftRows.label}>
          <ComposerEditor
            agentId={undefined}
            agents={props.agents}
            value={props.draft}
            placeholder={t("conversation.tasks.page.ask")}
            ariaLabel={t("conversation.tasks.page.ask")}
            disabled={phase() === "transcribing"}
            focusRequest={props.focusRequest}
            dictation={{ text: props.voice?.liveText ?? "", final: phase() === "transcribing" }}
            sendShortcut={props.sendShortcut}
            onSubmit={start}
            onValueChange={props.onDraftChange}
            attachments={props.files ? [...props.files] : undefined}
            onPasteFiles={props.onPasteFiles}
          />
        </div>
        <div class="composer-toolbar">
          <div class="tasks-page-composer-agent">
            <AgentSearchSelect
              agents={props.agents}
              agentId={props.agentId}
              label={t("conversation.tasks.page.agent", {
                name: agentOf(props.agents, props.agentId)?.name ?? props.agentId,
              })}
              onChange={props.onAgentChange}
            />
          </div>
          <div class="composer-primary-actions">
            <Show when={props.voice} fallback={send()}>
              {(voice) => (
                <>
                  <Show when={phase() === "preparing" && voice().modelProgress !== null}>
                    <span class="voice-model-progress" role="status">
                      {t("composer.voice.progress", { progress: voice().modelProgress ?? 0 })}
                    </span>
                  </Show>
                  <VoiceRecordingMorph
                    recording={phase() === "recording"}
                    levels={[...voice().levels]}
                    elapsedSeconds={voice().elapsedSeconds}
                    onCancel={() => voice().onCancel()}
                    onFinish={() => voice().onFinish()}
                    onSend={start}
                    send={send()}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      class="dictation-button"
                      aria-label={t(voiceButtonLabel(phase(), voice().modelProgress))}
                      disabled={busy() || voice().blocked === true}
                      onClick={() => voice().onStart()}
                    >
                      <Show when={busy()} fallback={<Mic aria-hidden="true" />}>
                        <LoaderCircle class="composer-spinner" aria-hidden="true" />
                      </Show>
                    </Button>
                  </VoiceRecordingMorph>
                </>
              )}
            </Show>
          </div>
        </div>
      </form>
    </div>
  );
}

function TaskTookLine(props: TasksPageProps & { took: TasksTook }) {
  const { t } = useText();
  const agent = () => agentOf(props.agents, props.took.task.agentId);
  return (
    <div class="tasks-page-took">
      <Show
        when={props.took.pending}
        fallback={
          <span class="tasks-page-took-agent">
            <AgentAvatar agent={agent()} class="tasks-page-avatar" />
            <span>{agent()?.name ?? props.took.task.agentId}</span>
          </span>
        }
      >
        <AgentSearchSelect
          agents={props.agents}
          agentId={props.took.task.agentId}
          label={t("conversation.tasks.page.reassign", {
            title: props.took.task.title,
            name: agent()?.name ?? props.took.task.agentId,
          })}
          onChange={props.onTookAgentChange}
        />
      </Show>
      <span class="tasks-page-took-text">{t("conversation.tasks.page.took", { title: props.took.task.title })}</span>
      <Show when={props.took.pending}>
        <Button type="button" variant="ghost" size="sm" onClick={() => props.onUndo()}>
          {t("conversation.tasks.page.undo")}
        </Button>
      </Show>
      <Button type="button" variant="ghost" size="sm" onClick={() => props.onOpenTook()}>
        {t("common.open")}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={t("conversation.tasks.page.dismiss")}
        onClick={() => props.onDismissTook()}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}

function TaskReview(props: {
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

function TaskCard(props: {
  task: AgentTask;
  agent: AgentProfile | undefined;
  selected: boolean;
  wait: AgentTaskWait;
  onOpen: () => void;
  onPass: () => Promise<boolean>;
  onRevise: (feedback: string) => Promise<boolean>;
}) {
  const { t, format } = useText();
  const titleId = createUniqueId();
  const status = () => agentTaskStatus(props.task, t, props.wait);
  const agentName = () => props.agent?.name ?? props.task.agentId;
  const changedAt = () => new Date(props.task.closedAt ?? props.task.updatedAt);
  const when = () => {
    const at = changedAt();
    return at.toDateString() === new Date().toDateString()
      ? format.date(at, { hour: "numeric", minute: "2-digit" })
      : format.date(at, { day: "numeric", month: "short" });
  };
  return (
    <article class="tasks-card" data-selected={props.selected ? "" : undefined} aria-labelledby={titleId}>
      <Button
        type="button"
        variant="ghost"
        class="tasks-card-open"
        aria-label={t("conversation.tasks.page.row", {
          title: props.task.title,
          agent: agentName(),
          status: status(),
        })}
        aria-pressed={props.selected ? "true" : "false"}
        onClick={() => props.onOpen()}
      >
        <span id={titleId} class="tasks-card-title" title={props.task.title}>
          {props.task.title}
        </span>
        <span class="tasks-card-status">
          <AgentTaskMark task={props.task} decorative />
          <span class="tasks-page-status" data-tone={props.wait ? "attention" : taskTone(props.task)}>
            {status()}
          </span>
        </span>
        <span class="tasks-card-meta">
          <AgentAvatar agent={props.agent} class="tasks-page-avatar" />
          <span class="tasks-card-agent">{agentName()}</span>
          <time datetime={changedAt().toISOString()}>{when()}</time>
        </span>
      </Button>
      <Show when={taskNeedsYou(props.task)}>
        <TaskReview titleId={titleId} onPass={props.onPass} onRevise={props.onRevise} />
      </Show>
    </article>
  );
}

const DONE_SHOWN = 6;

const BOARD_COLUMNS = ["waiting", "working", "needsYou", "closed"] as const satisfies readonly TasksSectionId[];

const COLUMN_TITLE = {
  waiting: "conversation.tasks.section.waiting",
  working: "conversation.tasks.section.working",
  needsYou: "conversation.tasks.section.needsYou",
  closed: "conversation.tasks.section.done",
} as const satisfies Record<(typeof BOARD_COLUMNS)[number], AppTextKey>;

function TasksBoard(props: TasksPageProps) {
  const { t } = useText();
  const ids = createUniqueId();
  const [view, setView] = createStore({ showAllDone: false });
  const waitOf = (task: AgentTask) => props.waitOf?.(task);
  const sections = createMemo(() => taskSections(props.tasks, true, undefined, (task) => waitOf(task) !== undefined));
  const tasksIn = (id: TasksSectionId) => sections().find((section) => section.id === id)?.tasks ?? [];
  const shownIn = (id: TasksSectionId) =>
    id === "closed" && !view.showAllDone ? tasksIn(id).slice(0, DONE_SHOWN) : tasksIn(id);
  return (
    <div class="tasks-board">
      <For each={BOARD_COLUMNS}>
        {(id) => (
          <section class="tasks-board-column" data-column={id} aria-labelledby={`${ids}-${id}`}>
            <h3 id={`${ids}-${id}`} class="tasks-page-section-heading">
              <span>{t(COLUMN_TITLE[id])}</span>
              <span class="tasks-page-count">{tasksIn(id).length}</span>
            </h3>
            <Show
              when={shownIn(id).length > 0}
              fallback={<p class="tasks-board-empty">{t("conversation.tasks.section.empty")}</p>}
            >
              <ul class="tasks-page-list">
                <For each={shownIn(id)} keyed={(task) => task.id}>
                  {(task) => (
                    <li data-arrived={props.took?.task.id === task().id ? "" : undefined}>
                      <TaskCard
                        task={task()}
                        agent={agentOf(props.agents, task().agentId)}
                        selected={props.selectedId === task().id}
                        wait={waitOf(task())}
                        onOpen={() => props.onSelect(props.selectedId === task().id ? null : task().id)}
                        onPass={() => props.onPass(task())}
                        onRevise={(feedback) => props.onRevise(task(), feedback)}
                      />
                    </li>
                  )}
                </For>
              </ul>
            </Show>
            <Show when={id === "closed" && tasksIn(id).length > DONE_SHOWN}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                class="tasks-page-show-all"
                aria-expanded={view.showAllDone ? "true" : "false"}
                onClick={() =>
                  setView((draft) => {
                    draft.showAllDone = !draft.showAllDone;
                  })
                }
              >
                {view.showAllDone
                  ? t("conversation.tasks.showLess")
                  : t("conversation.tasks.showAll", { count: tasksIn(id).length })}
              </Button>
            </Show>
          </section>
        )}
      </For>
    </div>
  );
}

const SIDE_CLOSE_FALLBACK_MS = 300;

export const TASKS_SIDE_DEFAULT = 420;
export const TASKS_SIDE_MIN = 320;
const TASKS_LIST_MIN = 320;

function TasksSidePanel(props: {
  tasks: readonly AgentTask[];
  taskId: string | null;
  panel: (taskId: string) => JSX.Element;
  onClose: () => void;
  width: number;
  onResize: (width: number) => void;
  onResizeEnd: (width: number) => void;
}) {
  const { t } = useText();
  const sideId = createUniqueId();
  const [view, setView] = createStore<{
    shownId: string | null;
    closing: boolean;
    pageWidth: number | null;
  }>({ shownId: untrack(() => props.taskId), closing: false, pageWidth: null });
  let side: HTMLDivElement | undefined;
  const maxFor = (page: number | null | undefined) =>
    page == null ? Number.POSITIVE_INFINITY : Math.max(TASKS_SIDE_MIN, page - TASKS_LIST_MIN);
  const width = () => Math.round(Math.min(maxFor(view.pageWidth), Math.max(TASKS_SIDE_MIN, props.width)));
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  const finishClose = () => {
    clearTimeout(closeTimer);
    setView((draft) => {
      draft.shownId = null;
      draft.closing = false;
    });
  };
  createEffect(
    () => props.taskId,
    (taskId) => {
      clearTimeout(closeTimer);
      if (taskId) {
        setView((draft) => {
          draft.shownId = taskId;
          draft.closing = false;
        });
        return;
      }
      if (!untrack(() => view.shownId)) return;
      if (prefersReducedMotion()) return finishClose();
      setView((draft) => {
        draft.closing = true;
      });
      closeTimer = setTimeout(finishClose, SIDE_CLOSE_FALLBACK_MS);
    },
  );
  onCleanup(() => clearTimeout(closeTimer));
  const shown = () => {
    const id = view.shownId;
    return id && props.tasks.some((task) => task.id === id) ? id : null;
  };
  let contentId: string | null = null;
  return (
    <Show when={shown()}>
      {(taskId) => {
        onCleanup(() => {
          contentId = null;
        });
        onSettled(() => {
          const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented || event.isComposing || view.closing) return;
            const target = event.target instanceof Element ? event.target : null;
            if (target?.closest("[role=dialog], [role=alertdialog], [role=menu], [role=listbox]")) return;
            if (
              target &&
              !target.closest(".tasks-page") &&
              target.closest("input, textarea, select, [contenteditable]")
            )
              return;
            event.preventDefault();
            props.onClose();
          };
          document.addEventListener("keydown", closeOnEscape);
          return () => document.removeEventListener("keydown", closeOnEscape);
        });
        return (
          <div
            ref={(element) => (side = element)}
            id={sideId}
            class="tasks-page-side"
            style={{ "--tasks-page-side-width": `${width()}px` }}
            data-closing={view.closing ? "" : undefined}
            inert={props.taskId === null}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "flex-basis" && view.closing) {
                finishClose();
              }
            }}
          >
            <PanelResizer
              class="right-panel-resizer"
              label={t("conversation.tasks.panel.resize")}
              controls={sideId}
              direction="right"
              value={width()}
              defaultValue={TASKS_SIDE_DEFAULT}
              min={TASKS_SIDE_MIN}
              max={() => maxFor(side?.parentElement?.clientWidth)}
              onResize={props.onResize}
              onResizeEnd={props.onResizeEnd}
              onParentResize={() =>
                setView((draft) => {
                  draft.pageWidth = side?.parentElement?.clientWidth ?? null;
                })
              }
            />
            <div class="tasks-page-side-clip">
              <For each={[taskId()]} keyed={(id) => id}>
                {(id) => {
                  const current = untrack(id);
                  const entering = contentId !== null && contentId !== current;
                  contentId = current;
                  return (
                    <div class="tasks-page-side-content" data-entering={entering ? "" : undefined}>
                      {props.panel(current)}
                    </div>
                  );
                }}
              </For>
            </div>
          </div>
        );
      }}
    </Show>
  );
}

function markComposerStuck(scroll: HTMLElement): void {
  const composer = scroll.querySelector(".tasks-page-composer");
  const stuck =
    composer !== null &&
    scroll.scrollTop > 0 &&
    Math.abs(composer.getBoundingClientRect().top - scroll.getBoundingClientRect().top) <= 1;
  scroll.toggleAttribute("data-composer-stuck", stuck);
}

export function TasksPage(props: TasksPageProps) {
  const { t } = useText();
  const headingId = createUniqueId();
  const empty = () => props.loaded === true && props.tasks.length === 0;
  return (
    <section class="tasks-page" aria-labelledby={headingId} data-empty={empty() && !props.notesOpen ? "" : undefined}>
      <div class="tasks-page-scroll" onScroll={(event) => markComposerStuck(event.currentTarget)}>
        <div class="tasks-page-column">
          <PageHeader
            class="tasks-page-header"
            title={t("conversation.tasks.title")}
            hostName={props.hostName}
            headingId={headingId}
            onBack={props.onBack}
            frame={props.frame}
          >
            <Show when={props.onNotesOpenChange}>
              {(change) => (
                <SlidingTabs.Root
                  class="tasks-page-tabs"
                  value={props.notesOpen ? "notes" : "tasks"}
                  onChange={(value: string) => change()(value === "notes")}
                >
                  <SlidingTabs.List aria-label={t("conversation.tasks.title")}>
                    <SlidingTabs.Trigger value="tasks">{t("conversation.tasks.title")}</SlidingTabs.Trigger>
                    <SlidingTabs.Trigger value="notes">{t("conversation.notes.title")}</SlidingTabs.Trigger>
                  </SlidingTabs.List>
                </SlidingTabs.Root>
              )}
            </Show>
          </PageHeader>
          <Show when={!props.notesOpen} fallback={props.notes}>
            <Show when={empty()}>
              <TasksEmptyPitch />
            </Show>
            <TasksComposer {...props} />
            <div class="tasks-page-took-slot" aria-live="polite">
              <Show when={props.took}>{(took) => <TaskTookLine {...props} took={took()} />}</Show>
            </div>
            <Show when={empty()} fallback={<TasksBoard {...props} />}>
              <TasksEmptyBoard agents={props.agents} />
            </Show>
          </Show>
        </div>
      </div>
      <TasksSidePanel
        tasks={props.tasks}
        taskId={props.notesOpen ? null : props.selectedId}
        panel={props.panel}
        onClose={() => props.onSelect(null)}
        width={props.sideWidth}
        onResize={props.onSideResize}
        onResizeEnd={props.onSideResizeEnd}
      />
    </section>
  );
}
