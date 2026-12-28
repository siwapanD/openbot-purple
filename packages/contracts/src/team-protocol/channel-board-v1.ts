import { INPUT_LIMITS } from "../input-limits";
import {
  CHANNEL_BOARD_PART_LIMIT,
  CHANNEL_BOARD_STATES,
  CHANNEL_BOARD_TASK_LIMIT,
  CHANNEL_BOARD_TITLE_LIMIT,
  parseChannelBoardCommand,
} from "../ipc-channel-board";
import {
  adminRoute,
  empty,
  fields,
  identifier,
  list,
  nullable,
  type OptionalRouteCodec,
  oneOf,
  string,
} from "./admin-wire";

export const CHANNEL_BOARD_CAPABILITY = "channel-board-v1";
export const CHANNEL_BOARD_ROUTES = {
  list: "/v1/channel-board/list",
  command: "/v1/channel-board/command",
} as const;

const title = string(CHANNEL_BOARD_TITLE_LIMIT);
const state = oneOf(...CHANNEL_BOARD_STATES);

export const CHANNEL_BOARD_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [
    CHANNEL_BOARD_ROUTES.list,
    adminRoute(
      empty,
      fields({
        tasks: list(
          fields({
            id: identifier,
            channelId: identifier,
            title,
            state,
            agentIds: list(identifier, INPUT_LIMITS.hostAgents),
            parts: list(
              fields({ id: identifier, agentId: nullable(identifier), title, state }),
              CHANNEL_BOARD_PART_LIMIT,
            ),
            updatedAt: string(80),
          }),
          CHANNEL_BOARD_TASK_LIMIT,
        ),
      }),
    ),
  ],
  [CHANNEL_BOARD_ROUTES.command, adminRoute((value) => ({ ...parseChannelBoardCommand(value) }), empty)],
]);
