import type { ChannelBoardCommand } from "@openbot/contracts/ipc";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";
import { useQueryScope } from "@/features/auth/context/mobile-session-context";
import { useChannels } from "@/features/channels/components/use-channels";
import {
  useMobileWorkspaceActions,
  useMobileWorkspaceSelector,
} from "@/features/workspace/context/mobile-workspace-context";
import { queryKeys } from "@/features/workspace/model/query-keys";
import { showsOnline } from "@/features/workspace/model/server-status";

const NO_CHANNELS: ReturnType<typeof useChannels>["channels"] = [];

export function useChannelBoard(serverId: string) {
  const queryScope = useQueryScope();
  const queryClient = useQueryClient();
  const focused = useIsFocused();
  const { loadChannelBoard, sendChannelBoardCommand } = useMobileWorkspaceActions();
  const supported = useMobileWorkspaceSelector((current) => current.canUseChannelBoard(serverId));
  const online = useMobileWorkspaceSelector((current) =>
    current.servers.some((server) => server.id === serverId && showsOnline(server)),
  );
  const { channels } = useChannels(serverId);
  const teams = supported ? channels.filter((channel) => !channel.archived) : NO_CHANNELS;
  const revisions = teams.map((channel) => `${channel.id}:${channel.revision}`).join(" ");
  const queryKey = queryKeys.channelBoard(queryScope, serverId);
  const board = useQuery({
    queryKey: [...queryKey, revisions],
    enabled: focused && online && supported,
    staleTime: 0,
    retry: false,
    placeholderData: (previous) => previous,
    queryFn: () => loadChannelBoard(serverId),
  });
  return {
    teams,
    tasks: board.data?.tasks ?? [],
    ready: !supported || !online || board.data !== undefined || board.isError,
    retry: board.isError ? () => void board.refetch() : null,
    command: async (command: ChannelBoardCommand) => {
      await sendChannelBoardCommand(command, serverId);
      await queryClient.invalidateQueries({ queryKey });
    },
  };
}
