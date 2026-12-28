import { INPUT_LIMITS } from "./input-limits";
import { isBoundedString, isIdentifier } from "./ipc-bounded-values";
import { CHANNEL_BOARD_STATES, CHANNEL_BOARD_TITLE_LIMIT, type ChannelBoardState } from "./ipc-channel-board";
import { isDynamicRecord, isOneOf } from "./runtime-values";

export const WORK_REPORT_RESULT_LIMIT = 20_000;
export const WORK_REPORT_TEXT_LIMIT = 400;
export const WORK_REPORT_STEP_LIMIT = 32;
export const WORK_REPORT_SKILL_LIMIT = 32;
export const WORK_REPORT_NOTE_LIMIT = 32;
export const WORK_REPORT_SKILL_NAME_LIMIT = 128;

export type WorkReportInput =
  | { kind: "agent"; agentId: string; taskId: string }
  | { kind: "channel"; channelId: string; taskId: string };

export interface WorkReportStep {
  id: string;
  agentId: string | null;
  title: string;
  state: ChannelBoardState;
  text: string;
}

export interface WorkReport {
  result: { agentId: string | null; text: string; truncated: boolean } | null;
  steps: WorkReportStep[];
  skills: { name: string; agentIds: string[] }[];
  notes: string[];
}

export function parseWorkReportInput(value: unknown): WorkReportInput {
  if (isDynamicRecord(value) && isIdentifier(value.taskId)) {
    const { kind, agentId, channelId, taskId } = value;
    if (kind === "agent" && isIdentifier(agentId)) return { kind, agentId, taskId };
    if (kind === "channel" && isIdentifier(channelId)) return { kind, channelId, taskId };
  }
  throw new Error("Provide a valid task.");
}

function isResult(value: unknown): boolean {
  return (
    value === null ||
    (isDynamicRecord(value) &&
      (value.agentId === null || isIdentifier(value.agentId)) &&
      isBoundedString(value.text, WORK_REPORT_RESULT_LIMIT) &&
      typeof value.truncated === "boolean")
  );
}

function isStep(value: unknown): boolean {
  return (
    isDynamicRecord(value) &&
    isIdentifier(value.id) &&
    (value.agentId === null || isIdentifier(value.agentId)) &&
    isBoundedString(value.title, CHANNEL_BOARD_TITLE_LIMIT) &&
    isOneOf(CHANNEL_BOARD_STATES, value.state) &&
    isBoundedString(value.text, WORK_REPORT_TEXT_LIMIT)
  );
}

function isSkill(value: unknown): boolean {
  return (
    isDynamicRecord(value) &&
    isBoundedString(value.name, WORK_REPORT_SKILL_NAME_LIMIT) &&
    Array.isArray(value.agentIds) &&
    value.agentIds.length <= INPUT_LIMITS.hostAgents &&
    value.agentIds.every(isIdentifier)
  );
}

const isListOf = (value: unknown, limit: number, matches: (item: unknown) => boolean): boolean =>
  Array.isArray(value) && value.length <= limit && value.every(matches);

export function isWorkReport(value: unknown): value is WorkReport {
  return (
    isDynamicRecord(value) &&
    isResult(value.result) &&
    isListOf(value.steps, WORK_REPORT_STEP_LIMIT, isStep) &&
    isListOf(value.skills, WORK_REPORT_SKILL_LIMIT, isSkill) &&
    isListOf(value.notes, WORK_REPORT_NOTE_LIMIT, (path) => isBoundedString(path, INPUT_LIMITS.path))
  );
}
