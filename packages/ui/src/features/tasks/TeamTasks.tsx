import type { ChannelBoardTask } from "@openbot/contracts/ipc";
import { buttonVariants, ChevronDown, SlidingTabs, UsersRound } from "@openbot/ui";
import { SearchPicker } from "@openbot/ui/components/SearchPicker";
import type { AgentProfile } from "@openbot/ui/data";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { ChannelAvatar } from "@openbot/ui/features/channels/ChannelAvatar";
import { useText } from "@openbot/ui/text";
import { cx } from "@openbot/ui/utils";
import { For, Show } from "solid-js";
import type { WorkTeam } from "./work-items";

export interface TaskTeams {
  channels: readonly WorkTeam[];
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
  team?: WorkTeam;
  agent?: AgentProfile;
}

const TEAM_TABS = 4;
const ALL_TEAMS = "all";

export const teamOf = (teams: TaskTeams | undefined, channelId: string | null | undefined) =>
  teams?.channels.find((channel) => channel.id === channelId);

const teamChoice = (team: WorkTeam): PickerChoice => ({ key: `team:${team.id}`, name: team.name, team });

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
  const value = () => (teamOf(props.teams, props.teams.filterId) ? `team:${props.teams.filterId}` : ALL_TEAMS);
  const change = (key: string) =>
    props.teams.onFilterChange(choices().find((choice) => choice.key === key)?.team?.id ?? null);
  return (
    <Show
      when={props.teams.channels.length <= TEAM_TABS}
      fallback={
        <ChoicePicker
          choices={choices()}
          value={value()}
          agents={props.agents}
          label={t("conversation.tasks.team.show")}
          align="end"
          class="tasks-team-filter"
          onChange={(choice) => change(choice.key)}
        />
      }
    >
      <SlidingTabs.Root class="tasks-team-tabs" value={value()} onChange={change}>
        <SlidingTabs.List aria-label={t("conversation.tasks.team.show")}>
          <For each={choices()} keyed={(choice) => choice.key}>
            {(choice) => (
              <SlidingTabs.Trigger value={choice().key}>
                <ChoicePicture choice={choice()} agents={props.agents} />
                <span class="tasks-team-name">{choice().name}</span>
              </SlidingTabs.Trigger>
            )}
          </For>
        </SlidingTabs.List>
      </SlidingTabs.Root>
    </Show>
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
