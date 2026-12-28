import type { ChannelBoardState, ChannelBoardTask, ChannelSummary } from "@openbot/contracts/ipc";
import type { AppTextKey } from "@openbot/i18n";
import type { TasksSectionId } from "@openbot/team-client/agent-tasks";
import { ArchiveRestore, Button, buttonVariants, ChevronDown, UsersRound } from "@openbot/ui";
import { SearchPicker } from "@openbot/ui/components/SearchPicker";
import type { AgentProfile } from "@openbot/ui/data";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { agentOf } from "@openbot/ui/features/agents/AgentSearchSelect";
import { ChannelAvatar } from "@openbot/ui/features/channels/ChannelAvatar";
import { TaskMark, type TaskMarkState } from "@openbot/ui/features/conversation/TaskList";
import { useText } from "@openbot/ui/text";
import { cx } from "@openbot/ui/utils";
import { createUniqueId, For, Show } from "solid-js";
import { TaskReview } from "./TaskReview";

export type TaskTeam = Pick<ChannelSummary, "id" | "name" | "members" | "icon" | "imageUrl">;

export interface TaskTeams {
  channels: readonly TaskTeam[];
  tasks: readonly ChannelBoardTask[];
  filterId: string | null;
  onFilterChange: (channelId: string | null) => void;
  targetId: string | null;
  onTargetChange: (channelId: string) => void;
  onOpen: (channelId: string) => void;
  onPass: (task: ChannelBoardTask) => Promise<boolean>;
  onReopen: (task: ChannelBoardTask) => Promise<boolean>;
  onRevise: (task: ChannelBoardTask, feedback: string) => Promise<boolean>;
}

interface PickerChoice {
  key: string;
  name: string;
  team?: TaskTeam;
  agent?: AgentProfile;
}

const AGENTS_SHOWN = 4;
const ALL_TEAMS = "all";

const STATE_TEXT = {
  queued: "conversation.tasks.state.queued",
  working: "conversation.tasks.state.running",
  completed: "conversation.tasks.state.completed",
  failed: "conversation.tasks.state.failed",
  stopped: "conversation.tasks.state.interrupted",
  passed: "conversation.tasks.section.done",
} as const satisfies Record<ChannelBoardState, AppTextKey>;

const STATE_MARK = {
  queued: "pending",
  working: "active",
  completed: "done",
  failed: "failed",
  stopped: "failed",
  passed: "done",
} as const satisfies Record<ChannelBoardState, TaskMarkState>;

const STATE_TONE = {
  queued: undefined,
  working: "working",
  completed: "attention",
  failed: "danger",
  stopped: "danger",
  passed: undefined,
} as const satisfies Record<ChannelBoardState, string | undefined>;

const STATE_SECTION = {
  queued: "waiting",
  working: "working",
  completed: "needsYou",
  failed: "needsYou",
  stopped: "needsYou",
  passed: "closed",
} as const satisfies Record<ChannelBoardState, TasksSectionId>;

export const teamTaskSection = (task: ChannelBoardTask): TasksSectionId => STATE_SECTION[task.state];

export const teamOf = (teams: TaskTeams | undefined, channelId: string | null | undefined) =>
  teams?.channels.find((channel) => channel.id === channelId);

const teamChoice = (team: TaskTeam): PickerChoice => ({ key: `team:${team.id}`, name: team.name, team });

function ChoicePicture(props: { choice: PickerChoice | undefined; agents: readonly AgentProfile[] }) {
  return (
    <span class="tasks-team-picture">
      <Show
        when={props.choice?.team}
        fallback={
          <Show when={props.choice?.agent} fallback={<UsersRound aria-hidden="true" />}>
            {(agent) => <AgentAvatar agent={agent()} class="tasks-page-avatar" />}
          </Show>
        }
      >
        {(team) => (
          <ChannelAvatar
            layout="cluster"
            members={team().members}
            agents={props.agents}
            icon={team().icon}
            imageUrl={team().imageUrl}
          />
        )}
      </Show>
    </span>
  );
}

function ChoicePicker(props: {
  choices: readonly PickerChoice[];
  value: string;
  agents: readonly AgentProfile[];
  label: string;
  align?: "start" | "end";
  class?: string;
  onChange: (choice: PickerChoice) => void;
}) {
  const { t } = useText();
  const current = () => props.choices.find((choice) => choice.key === props.value);
  return (
    <SearchPicker<PickerChoice>
      options={props.choices}
      optionKey={(choice) => choice.key}
      optionName={(choice) => choice.name}
      value={props.value}
      onChange={props.onChange}
      label={props.label}
      searchLabel={t("conversation.tasks.team.search")}
      emptyText={(query) => t("conversation.tasks.team.noMatch", { query })}
      leading={(choice) => <ChoicePicture choice={choice} agents={props.agents} />}
      align={props.align}
      triggerClass={cx(buttonVariants({ variant: "ghost", size: "sm" }), "tasks-page-agent", props.class)}
      triggerLabel={`${props.label}: ${current()?.name ?? ""}`}
    >
      <ChoicePicture choice={current()} agents={props.agents} />
      <span class="tasks-team-name">{current()?.name}</span>
      <ChevronDown class="tasks-page-agent-chevron" aria-hidden="true" />
    </SearchPicker>
  );
}

export function TeamFilter(props: { teams: TaskTeams; agents: readonly AgentProfile[] }) {
  const { t } = useText();
  const choices = (): PickerChoice[] => [
    { key: ALL_TEAMS, name: t("conversation.tasks.team.all") },
    ...props.teams.channels.map(teamChoice),
  ];
  return (
    <ChoicePicker
      choices={choices()}
      value={teamOf(props.teams, props.teams.filterId) ? `team:${props.teams.filterId}` : ALL_TEAMS}
      agents={props.agents}
      label={t("conversation.tasks.team.show")}
      align="end"
      class="tasks-team-filter"
      onChange={(choice) => props.teams.onFilterChange(choice.team?.id ?? null)}
    />
  );
}

export function TeamTaskTarget(props: {
  teams: TaskTeams;
  agents: readonly AgentProfile[];
  agentId: string;
  onAgentChange: (agentId: string) => void;
}) {
  const { t } = useText();
  const choices = (): PickerChoice[] => [
    ...props.teams.channels.map(teamChoice),
    ...props.agents.map((agent) => ({ key: `agent:${agent.id}`, name: agent.name, agent })),
  ];
  return (
    <ChoicePicker
      choices={choices()}
      value={teamOf(props.teams, props.teams.targetId) ? `team:${props.teams.targetId}` : `agent:${props.agentId}`}
      agents={props.agents}
      label={t("conversation.tasks.team.assign")}
      onChange={(choice) => {
        if (choice.team) props.teams.onTargetChange(choice.team.id);
        else if (choice.agent) props.onAgentChange(choice.agent.id);
      }}
    />
  );
}

export function TeamTaskCard(props: { task: ChannelBoardTask; teams: TaskTeams; agents: readonly AgentProfile[] }) {
  const { t, format } = useText();
  const titleId = createUniqueId();
  const team = () => teamOf(props.teams, props.task.channelId);
  const status = () => t(STATE_TEXT[props.task.state]);
  const progress = () =>
    props.task.parts.length > 0
      ? t("conversation.tasks.team.parts", {
          done: props.task.parts.filter((part) => part.state === "completed").length,
          total: props.task.parts.length,
        })
      : null;
  const changedAt = () => new Date(props.task.updatedAt);
  const when = () =>
    changedAt().toDateString() === new Date().toDateString()
      ? format.date(changedAt(), { hour: "numeric", minute: "2-digit" })
      : format.date(changedAt(), { day: "numeric", month: "short" });
  const agents = () =>
    props.task.agentIds.flatMap((id) => {
      const agent = agentOf(props.agents, id);
      return agent ? [agent] : [];
    });
  const summary = () => [status(), progress()].filter(Boolean).join(", ");
  const workers = () => [team()?.name, ...agents().map((agent) => agent.name)].filter(Boolean).join(", ");
  return (
    <article class="tasks-card" aria-labelledby={titleId}>
      <Button
        type="button"
        variant="ghost"
        class="tasks-card-open"
        aria-label={t("conversation.tasks.page.row", {
          title: props.task.title,
          agent: workers(),
          status: summary(),
        })}
        onClick={() => props.teams.onOpen(props.task.channelId)}
      >
        <span id={titleId} class="tasks-card-title" title={props.task.title}>
          {props.task.title}
        </span>
        <span class="tasks-card-status">
          <span class="agent-tasks-mark" aria-hidden="true">
            <TaskMark state={STATE_MARK[props.task.state]} />
          </span>
          <span class="tasks-page-status" data-tone={STATE_TONE[props.task.state]}>
            {status()}
          </span>
          <Show when={progress()}>{(text) => <span class="tasks-team-progress">{text()}</span>}</Show>
        </span>
        <span class="tasks-card-meta">
          <span
            class="tasks-team-agents"
            title={agents()
              .map((agent) => agent.name)
              .join(", ")}
          >
            <For each={agents().slice(0, AGENTS_SHOWN)} keyed={(agent) => agent.id}>
              {(agent) => <AgentAvatar agent={agent()} class="tasks-page-avatar" />}
            </For>
            <Show when={agents().length > AGENTS_SHOWN}>
              <span>+{agents().length - AGENTS_SHOWN}</span>
            </Show>
          </span>
          <span class="tasks-card-agent">{team()?.name}</span>
          <time datetime={changedAt().toISOString()}>{when()}</time>
        </span>
      </Button>
      <Show when={teamTaskSection(props.task) === "needsYou"}>
        <TaskReview
          titleId={titleId}
          onPass={() => props.teams.onPass(props.task)}
          onRevise={(feedback) => props.teams.onRevise(props.task, feedback)}
        />
      </Show>
      <Show when={props.task.state === "passed"}>
        <div class="tasks-card-actions">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-describedby={titleId}
            onClick={() => void props.teams.onReopen(props.task)}
          >
            <ArchiveRestore aria-hidden="true" />
            {t("conversation.tasks.review.reopen")}
          </Button>
        </div>
      </Show>
    </article>
  );
}
