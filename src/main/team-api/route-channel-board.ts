import { canAdministerServer, parseChannelBoardCommand } from "@openbot/contracts/ipc";
import { CHANNEL_BOARD_CAPABILITY, CHANNEL_BOARD_ROUTES } from "@openbot/contracts/team-protocol/channel-board-v1";
import { sourceText } from "@openbot/i18n/source";
import type { ChannelService } from "../../backend/channel-service";
import { runCauseEffect } from "../../backend/effect-boundary";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson } from "./request-helpers";
import {
  agentsWithoutChat,
  channelVisible,
  NO_HIDDEN_AGENTS,
  requireChatAgent,
  requireVisibleChannel,
  visibleTasks,
} from "./route-channels";

export async function routeChannelBoard(
  context: TeamApiRequestContext,
  channels: ChannelService | undefined,
  hiddenAgentIds: ReadonlySet<string> = NO_HIDDEN_AGENTS,
): Promise<RouteOutcome> {
  const { method, url, capabilities, member, request, json, empty } = context;
  const { pathname } = url;
  if (method !== "POST" || (pathname !== CHANNEL_BOARD_ROUTES.list && pathname !== CHANNEL_BOARD_ROUTES.command))
    return "unmatched";
  if (!channels || !capabilities.has(CHANNEL_BOARD_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.channelsUnsupported"));
  const hidden = canAdministerServer(member.role) ? NO_HIDDEN_AGENTS : hiddenAgentIds;
  if (pathname === CHANNEL_BOARD_ROUTES.list)
    return json(200, {
      tasks: channels.boardTasks((channelId, tasks) =>
        channelVisible(channels, channelId, hidden) ? visibleTasks(channels, channelId, tasks, hidden) : [],
      ),
    });
  const input = parseChannelBoardCommand(await readJson(request));
  requireVisibleChannel(channels, input.channelId, hidden);
  const agentIds = [
    ...(input.type === "start" ? [] : channels.boardAgentIds(input.channelId, input.taskId)),
    ...("text" in input ? channels.namedAgents(input.channelId, input.text) : []),
  ];
  for (const agentId of agentIds) requireChatAgent(context, agentId, hidden);
  await runCauseEffect(
    channels.boardCommand(input, {
      id: member.id,
      name: member.name ?? "Team member",
      unusableAgentIds: agentsWithoutChat(context, channels, input.channelId, hidden),
    }),
  );
  if (input.type === "start" || input.type === "revise") context.sentMessage(input.operationId);
  return empty(204);
}
