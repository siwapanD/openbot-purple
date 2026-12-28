import {
  type ChannelBoardCommand,
  type ChannelBoardSnapshot,
  type ChannelBoardTask,
  type ChannelSummary,
  channelBoardNeedsReview,
} from "@openbot/contracts/ipc";
import { currentText } from "@openbot/ui/text";
import { createEffect, createSignal, onCleanup, untrack } from "solid-js";
import { actionToast } from "../../action-toast";

const RELOAD_DELAY_MS = 250;

export interface TeamTasksSource {
  available: () => boolean;
  channels: () => readonly ChannelSummary[];
  list: (serverId: string) => Promise<ChannelBoardSnapshot>;
  command: (command: ChannelBoardCommand, serverId: string) => Promise<void>;
  open: (channelId: string) => void;
}

export function createTeamTasks(deps: {
  source: () => TeamTasksSource | undefined;
  serverId: () => string | null;
  active: () => boolean;
}) {
  const [tasks, setTasks] = createSignal<readonly ChannelBoardTask[]>([]);
  const [loaded, setLoaded] = createSignal(false);
  let request = 0;
  let reported = false;

  const usable = () => {
    const source = deps.source();
    return source?.available() ? source : undefined;
  };
  const channels = () => (usable()?.channels() ?? []).filter((channel) => !channel.archived);

  async function load(source: TeamTasksSource, serverId: string): Promise<void> {
    const current = ++request;
    try {
      const board = await source.list(serverId);
      if (current !== request) return;
      setTasks(board.tasks);
      setLoaded(true);
      reported = false;
    } catch (error) {
      if (current !== request) return;
      setLoaded(true);
      if (reported) return;
      reported = true;
      const { t, errorMessage } = currentText();
      actionToast.error(errorMessage(error, t("conversation.tasks.error.load")));
    }
  }

  createEffect(deps.serverId, () => {
    request++;
    setTasks([]);
    setLoaded(false);
  });

  createEffect(
    () => ({
      source: deps.active() ? usable() : undefined,
      serverId: deps.serverId(),
      revisions: channels()
        .map((channel) => `${channel.id}:${channel.revision}`)
        .join(" "),
    }),
    ({ source, serverId }) => {
      if (!source || !serverId) return;
      const timer = setTimeout(() => void load(source, serverId), untrack(loaded) ? RELOAD_DELAY_MS : 0);
      return () => clearTimeout(timer);
    },
  );

  onCleanup(() => {
    request++;
  });

  return {
    channels,
    tasks,
    loaded: () => usable() === undefined || loaded(),
    toReview: () => (usable() ? tasks().filter(channelBoardNeedsReview).length : 0),
    open: (channelId: string) => usable()?.open(channelId),
    command: async (command: ChannelBoardCommand): Promise<void> => {
      const source = usable();
      const serverId = deps.serverId();
      if (!source || !serverId) throw new Error(currentText().t("error.team.channelsUnsupported"));
      await source.command(command, serverId);
      if (deps.serverId() === serverId) await load(source, serverId);
    },
  };
}
