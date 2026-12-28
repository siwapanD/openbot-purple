import { INPUT_LIMITS } from "./input-limits";
import { isBoundedString, isIdentifier } from "./ipc-bounded-values";
import { type DynamicRecord, isDynamicRecord, isOneOf } from "./runtime-values";

export const CHANNEL_BOARD_TASK_LIMIT = 100;
export const CHANNEL_BOARD_PART_LIMIT = 16;
export const CHANNEL_BOARD_TITLE_LIMIT = 160;

export const CHANNEL_BOARD_STATES = ["queued", "working", "completed", "failed", "stopped", "passed"] as const;
export type ChannelBoardState = (typeof CHANNEL_BOARD_STATES)[number];

export interface ChannelBoardPart {
  id: string;
  agentId: string | null;
  title: string;
  state: ChannelBoardState;
}

export interface ChannelBoardTask {
  id: string;
  channelId: string;
  title: string;
  state: ChannelBoardState;
  agentIds: string[];
  parts: ChannelBoardPart[];
  updatedAt: string;
}

export interface ChannelBoardSnapshot {
  tasks: ChannelBoardTask[];
}

export type ChannelBoardCommand =
  | { type: "start"; operationId: string; channelId: string; text: string; attachmentDraftIds: string[] }
  | { type: "revise"; operationId: string; channelId: string; taskId: string; text: string }
  | { type: "pass" | "reopen"; operationId: string; channelId: string; taskId: string };

export const channelBoardNeedsReview = (task: ChannelBoardTask): boolean =>
  task.state === "completed" || task.state === "failed" || task.state === "stopped";

function isBoardWork(value: DynamicRecord): boolean {
  return (
    isIdentifier(value.id) &&
    isBoundedString(value.title, CHANNEL_BOARD_TITLE_LIMIT) &&
    isOneOf(CHANNEL_BOARD_STATES, value.state)
  );
}

function isChannelBoardPart(value: unknown): value is ChannelBoardPart {
  return isDynamicRecord(value) && isBoardWork(value) && (value.agentId === null || isIdentifier(value.agentId));
}

function isChannelBoardTask(value: unknown): value is ChannelBoardTask {
  return (
    isDynamicRecord(value) &&
    isBoardWork(value) &&
    isIdentifier(value.channelId) &&
    Array.isArray(value.agentIds) &&
    value.agentIds.length <= INPUT_LIMITS.hostAgents &&
    value.agentIds.every(isIdentifier) &&
    Array.isArray(value.parts) &&
    value.parts.length <= CHANNEL_BOARD_PART_LIMIT &&
    value.parts.every(isChannelBoardPart) &&
    isBoundedString(value.updatedAt, 80) &&
    Number.isFinite(Date.parse(value.updatedAt))
  );
}

export function isChannelBoardSnapshot(value: unknown): value is ChannelBoardSnapshot {
  return (
    isDynamicRecord(value) &&
    Array.isArray(value.tasks) &&
    value.tasks.length <= CHANNEL_BOARD_TASK_LIMIT &&
    value.tasks.every(isChannelBoardTask)
  );
}

export function parseChannelBoardCommand(value: unknown): ChannelBoardCommand {
  if (isDynamicRecord(value) && isIdentifier(value.operationId) && isIdentifier(value.channelId)) {
    const { operationId, channelId, type, taskId, text, attachmentDraftIds } = value;
    if (
      type === "start" &&
      isBoundedString(text, INPUT_LIMITS.messageText) &&
      Array.isArray(attachmentDraftIds) &&
      attachmentDraftIds.length <= INPUT_LIMITS.attachments &&
      attachmentDraftIds.every(isIdentifier) &&
      new Set(attachmentDraftIds).size === attachmentDraftIds.length &&
      (text.trim().length > 0 || attachmentDraftIds.length > 0)
    )
      return { type, operationId, channelId, text, attachmentDraftIds };
    if (isIdentifier(taskId)) {
      if (type === "revise" && isBoundedString(text, INPUT_LIMITS.messageText) && text.trim().length > 0)
        return { type, operationId, channelId, taskId, text };
      if (type === "pass" || type === "reopen") return { type, operationId, channelId, taskId };
    }
  }
  throw new Error("Provide a valid team task command.");
}
