import type { AgentTask, DraftAttachment } from "@openbot/contracts/ipc";
import type { AppTextKey } from "@openbot/i18n";
import { plainTaskTitle } from "@openbot/team-client/agent-tasks";
import {
  ArrowUp,
  Button,
  FileText,
  LayoutDashboard,
  LoaderCircle,
  Mic,
  SlidingTabs,
  WandSparkles,
  X,
} from "@openbot/ui";
import { PanelResizer } from "@openbot/ui/components/PanelResizer";
import type { AgentProfile } from "@openbot/ui/data";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { AgentSearchSelect, agentOf } from "@openbot/ui/features/agents/AgentSearchSelect";
import type { AgentTaskWait } from "@openbot/ui/features/conversation/AgentTasks";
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
  createSignal,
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
import { type TaskTeams, TeamFilter, TeamTaskTarget, teamOf } from "./TeamTasks";
import { WorkCard } from "./WorkCard";
import { WorkDetailDialog, type WorkLinks, type WorkReportView } from "./WorkDetailDialog";
import { agentWorkItem, STAGE_TITLE, teamWorkItem, WORK_STAGES, type WorkItem, type WorkStage } from "./work-items";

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

export type TasksTab = "board" | "notes" | "skills";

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
  teams?: TaskTeams | undefined;
  loaded?: boolean | undefined;
  tab: TasksTab;
  tabs: readonly TasksTab[];
  onTabChange: (tab: TasksTab) => void;
  notes?: JSX.Element;
  skills?: JSX.Element;
  detailId: string | null;
  onDetailChange: (taskId: string | null) => void;
  report: WorkReportView;
  links: WorkLinks;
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
  onReopen: (task: AgentTask) => Promise<boolean>;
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
  const addressable = () => {
    const team = teamOf(props.teams, props.teams?.targetId);
    return team
      ? props.agents.filter((agent) => team.members.some((member) => member.agentId === agent.id))
      : props.agents;
  };
  const sendVoice = () => (
    <Button type="submit" variant="ghost" class="voice-button" aria-label={t("composer.send.voice")}>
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
            agents={addressable()}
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
            <Show
              when={props.teams?.channels.length ? props.teams : undefined}
              fallback={
                <AgentSearchSelect
                  agents={props.agents}
                  agentId={props.agentId}
                  label={t("conversation.tasks.page.agent", {
                    name: agentOf(props.agents, props.agentId)?.name ?? props.agentId,
                  })}
                  onChange={props.onAgentChange}
                />
              }
            >
              {(teams) => (
                <TeamTaskTarget
                  teams={teams()}
                  agents={props.agents}
                  agentId={props.agentId}
                  onAgentChange={props.onAgentChange}
                />
              )}
            </Show>
          </div>
          <div class="composer-primary-actions">
            <Show when={props.voice}>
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
                    send={phase() === "recording" ? sendVoice() : null}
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
            <Show when={phase() !== "recording"}>
              <Button
                type="submit"
                class="work-accent tasks-page-start"
                aria-label={t("conversation.tasks.page.start")}
                disabled={!canStart()}
              >
                <ArrowUp aria-hidden="true" />
                <span class="tasks-page-start-label">{t("conversation.tasks.page.start")}</span>
              </Button>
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

const DONE_SHOWN = 12;

function TasksBoard(props: TasksPageProps & { items: readonly WorkItem[] }) {
  const { t } = useText();
  const ids = createUniqueId();
  const [showAllDone, setShowAllDone] = createSignal(false);
  const itemsIn = (stage: WorkStage) => props.items.filter((item) => item.stage === stage);
  const shownIn = (stage: WorkStage) =>
    stage === "closed" && !showAllDone() ? itemsIn(stage).slice(0, DONE_SHOWN) : itemsIn(stage);
  return (
    <div class="tasks-board">
      <For each={WORK_STAGES}>
        {(stage) => (
          <section class="tasks-board-column" data-column={stage} aria-labelledby={`${ids}-${stage}`}>
            <h3 id={`${ids}-${stage}`} class="tasks-board-heading">
              <span>{t(STAGE_TITLE[stage])}</span>
              <span class="tasks-board-count">{itemsIn(stage).length}</span>
            </h3>
            <Show
              when={shownIn(stage).length > 0}
              fallback={<p class="tasks-board-empty">{t("conversation.tasks.section.empty")}</p>}
            >
              <ul class="tasks-page-list">
                <For each={shownIn(stage)} keyed={(item) => item.id}>
                  {(item) => (
                    <li data-arrived={props.took?.task.id === item().id ? "" : undefined}>
                      <WorkCard
                        item={item()}
                        selected={props.detailId === item().id || props.selectedId === item().id}
                        onOpen={() => props.onDetailChange(item().id)}
                        onPass={() => passWork(props, item())}
                        onRevise={(feedback) => reviseWork(props, item(), feedback)}
                      />
                    </li>
                  )}
                </For>
              </ul>
            </Show>
            <Show when={stage === "closed" && itemsIn(stage).length > DONE_SHOWN}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                class="tasks-page-show-all"
                aria-expanded={showAllDone() ? "true" : "false"}
                onClick={() => setShowAllDone((shown) => !shown)}
              >
                {showAllDone()
                  ? t("conversation.tasks.showLess")
                  : t("conversation.tasks.showAll", { count: itemsIn(stage).length })}
              </Button>
            </Show>
          </section>
        )}
      </For>
    </div>
  );
}

async function passWork(props: TasksPageProps, item: WorkItem): Promise<boolean> {
  if (item.task) return props.onPass(item.task);
  return item.team && props.teams ? props.teams.onPass(item.team) : false;
}

async function reviseWork(props: TasksPageProps, item: WorkItem, feedback: string): Promise<boolean> {
  if (item.task) return props.onRevise(item.task, feedback);
  return item.team && props.teams ? props.teams.onRevise(item.team, feedback) : false;
}

async function reopenWork(props: TasksPageProps, item: WorkItem): Promise<boolean> {
  if (item.task) return props.onReopen(item.task);
  return item.team && props.teams ? props.teams.onReopen(item.team) : false;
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

const TAB_ICON = { board: LayoutDashboard, notes: FileText, skills: WandSparkles } as const;
const TAB_TITLE = {
  board: "conversation.tasks.tab.board",
  notes: "conversation.notes.title",
  skills: "conversation.skillHub.title",
} as const satisfies Record<TasksTab, AppTextKey>;

function TasksTabs(props: { tabs: readonly TasksTab[]; tab: TasksTab; onChange: (tab: TasksTab) => void }) {
  const { t } = useText();
  return (
    <SlidingTabs.Root
      class="tasks-tabs"
      value={props.tab}
      onChange={(value: string) => {
        const tab = props.tabs.find((candidate) => candidate === value);
        if (tab) props.onChange(tab);
      }}
    >
      <SlidingTabs.List aria-label={t("conversation.tasks.title")}>
        <For each={props.tabs}>
          {(tab) => {
            const Icon = TAB_ICON[tab];
            return (
              <SlidingTabs.Trigger value={tab}>
                <Icon aria-hidden="true" />
                {t(TAB_TITLE[tab])}
              </SlidingTabs.Trigger>
            );
          }}
        </For>
      </SlidingTabs.List>
    </SlidingTabs.Root>
  );
}

export function TasksPage(props: TasksPageProps) {
  const { t } = useText();
  const headingId = createUniqueId();
  const onBoard = () => props.tab === "board";
  const empty = () =>
    props.loaded === true && props.tasks.length === 0 && !props.teams?.tasks.length && !props.teams?.filterId;
  const allItems = createMemo(() => [
    ...props.tasks.map((task) => agentWorkItem(task, props.agents, props.waitOf?.(task), t)),
    ...(props.teams?.tasks ?? []).map((work) =>
      teamWorkItem(work, teamOf(props.teams, work.channelId), props.agents, t),
    ),
  ]);
  const shownItems = createMemo(() => {
    const filterId = props.teams?.filterId ?? null;
    return allItems()
      .filter((item) => filterId === null || item.team?.channelId === filterId)
      .sort((left, right) => Date.parse(right.at) - Date.parse(left.at));
  });
  const detail = () => allItems().find((item) => item.id === props.detailId) ?? null;
  const closeAfter = async (id: string, action: Promise<boolean>) => {
    const done = await action;
    if (done && props.detailId === id) props.onDetailChange(null);
    return done;
  };
  return (
    <section class="tasks-page" aria-labelledby={headingId} data-empty={empty() && onBoard() ? "" : undefined}>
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
            <Show when={onBoard() && props.teams?.channels.length ? props.teams : undefined}>
              {(teams) => <TeamFilter teams={teams()} agents={props.agents} />}
            </Show>
          </PageHeader>
          <Show when={props.tabs.length > 1}>
            <TasksTabs tabs={props.tabs} tab={props.tab} onChange={props.onTabChange} />
          </Show>
          <Show when={props.tab === "notes"}>{props.notes}</Show>
          <Show when={props.tab === "skills"}>{props.skills}</Show>
          <Show when={onBoard()}>
            <Show when={empty()}>
              <TasksEmptyPitch />
            </Show>
            <TasksComposer {...props} />
            <div class="tasks-page-took-slot" aria-live="polite">
              <Show when={props.took}>{(took) => <TaskTookLine {...props} took={took()} />}</Show>
            </div>
            <Show when={empty()} fallback={<TasksBoard {...props} items={shownItems()} />}>
              <TasksEmptyBoard agents={props.agents} />
            </Show>
          </Show>
        </div>
      </div>
      <TasksSidePanel
        tasks={props.tasks}
        taskId={onBoard() ? props.selectedId : null}
        panel={props.panel}
        onClose={() => props.onSelect(null)}
        width={props.sideWidth}
        onResize={props.onSideResize}
        onResizeEnd={props.onSideResizeEnd}
      />
      <WorkDetailDialog
        item={detail()}
        agents={props.agents}
        report={props.report}
        links={props.links}
        onClose={() => props.onDetailChange(null)}
        onPass={(item) => closeAfter(item.id, passWork(props, item))}
        onRevise={(item, feedback) => closeAfter(item.id, reviseWork(props, item, feedback))}
        onReopen={(item) => reopenWork(props, item)}
        onOpenConversation={(item) => {
          props.onDetailChange(null);
          if (item.team) props.teams?.onOpen(item.team.channelId);
          else props.onSelect(item.id);
        }}
      />
    </section>
  );
}
