import type { ChannelSummary } from "@openbot/contracts/ipc";
import { CHANNEL_BOARD_CAPABILITY } from "@openbot/contracts/team-protocol/channel-board-v1";
import { runTeamEffect } from "@openbot/team-client";
import {
  listChannelBoard,
  sendChannelBoardCommand,
  type TeamApiRequest,
  type TeamRequestError,
} from "@openbot/team-client/team-api-requests";
import { Effect } from "effect";
import type { TeamTasksSource } from "../tasks/team-tasks-state";
import type { WebWorkspace } from "./web-client-context";

export function webTeamTasksSource(
  workspace: Pick<WebWorkspace, "state">,
  hostRequest: (serverId?: string) => TeamApiRequest,
  channels: { list: () => readonly ChannelSummary[]; open: (channelId: string) => void },
): TeamTasksSource {
  const run = <A>(effect: Effect.Effect<A, TeamRequestError>) =>
    runTeamEffect(effect.pipe(Effect.mapError((error) => error.cause)));
  return {
    available: () => workspace.state.capabilities.includes(CHANNEL_BOARD_CAPABILITY),
    channels: channels.list,
    list: (serverId) => run(listChannelBoard(hostRequest(serverId))),
    command: (command, serverId) => run(sendChannelBoardCommand(hostRequest(serverId), command)),
    open: channels.open,
  };
}
