import { INPUT_LIMITS } from "../input-limits";
import { CHANNEL_BOARD_STATES, CHANNEL_BOARD_TITLE_LIMIT } from "../ipc-channel-board";
import {
  parseWorkReportInput,
  WORK_REPORT_NOTE_LIMIT,
  WORK_REPORT_RESULT_LIMIT,
  WORK_REPORT_SKILL_LIMIT,
  WORK_REPORT_SKILL_NAME_LIMIT,
  WORK_REPORT_STEP_LIMIT,
  WORK_REPORT_TEXT_LIMIT,
} from "../ipc-work-report";
import {
  adminRoute,
  boolean,
  fields,
  identifier,
  list,
  nullable,
  type OptionalRouteCodec,
  oneOf,
  string,
} from "./admin-wire";

export const WORK_REPORT_CAPABILITY = "work-report-v1";
export const WORK_REPORT_ROUTES = { read: "/v1/work-report/read" } as const;

const agentId = nullable(identifier);

export const WORK_REPORT_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [
    WORK_REPORT_ROUTES.read,
    adminRoute(
      (value) => ({ ...parseWorkReportInput(value) }),
      fields({
        result: nullable(fields({ agentId, text: string(WORK_REPORT_RESULT_LIMIT), truncated: boolean })),
        steps: list(
          fields({
            id: identifier,
            agentId,
            title: string(CHANNEL_BOARD_TITLE_LIMIT),
            state: oneOf(...CHANNEL_BOARD_STATES),
            text: string(WORK_REPORT_TEXT_LIMIT),
          }),
          WORK_REPORT_STEP_LIMIT,
        ),
        skills: list(
          fields({
            name: string(WORK_REPORT_SKILL_NAME_LIMIT),
            agentIds: list(identifier, INPUT_LIMITS.hostAgents),
          }),
          WORK_REPORT_SKILL_LIMIT,
        ),
        notes: list(string(INPUT_LIMITS.path), WORK_REPORT_NOTE_LIMIT),
      }),
    ),
  ],
]);
