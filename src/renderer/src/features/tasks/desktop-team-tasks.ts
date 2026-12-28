import { LOCAL_SERVER_ID } from "@openbot/contracts/ipc";
import { CHANNEL_BOARD_CAPABILITY } from "@openbot/contracts/team-protocol/channel-board-v1";
import { noteAgentRequest } from "../../agent-requests";
import { useChannels } from "../channels/channels-context";
import { useServers } from "../servers/servers-context";
import type { TeamTasksSource } from "./team-tasks-state";

export function useDesktopTeamTasks(): TeamTasksSource {
  const channels = useChannels();
  const { activeServerId, activeServerSupportsCapability } = useServers();
  return {
    available: () => activeServerId() === LOCAL_SERVER_ID || activeServerSupportsCapability(CHANNEL_BOARD_CAPABILITY),
    channels: () => channels.state.channels,
    list: (serverId) => window.openbot.agent.listChannelBoard(serverId),
    command: (command, serverId) => {
      if (command.type === "start" || command.type === "revise")
        for (const member of channels.state.channels.find((channel) => channel.id === command.channelId)?.members ?? [])
          noteAgentRequest(serverId, member.agentId);
      return window.openbot.agent.channelBoardCommand(command, serverId);
    },
    open: (channelId) => void channels.open(channelId),
  };
}
