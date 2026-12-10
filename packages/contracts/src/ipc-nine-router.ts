import { isBoolean, isDynamicRecord, isOneOf, isString } from "./runtime-values";

export const NINE_ROUTER_LIMITS = { url: 512, password: 256, models: 200, modelId: 200 } as const;

export interface NineRouterSettings {
  url: string;
  hasPassword: boolean;
}

export interface SaveNineRouterInput {
  url: string;
  password?: string;
}

export interface TestNineRouterInput {
  url: string;
  password?: string;
}

export const NINE_ROUTER_TEST_STATUSES = ["ok", "invalidUrl", "unreachable", "signInFailed"] as const;
export type NineRouterTestStatus = (typeof NINE_ROUTER_TEST_STATUSES)[number];

export interface NineRouterTestResult {
  status: NineRouterTestStatus;
  models: string[];
}

export function decodeNineRouterSettings(value: unknown): NineRouterSettings {
  if (!isDynamicRecord(value) || !isString(value.url) || !isBoolean(value.hasPassword))
    throw new Error("Invalid 9Router settings.");
  return { url: value.url, hasPassword: value.hasPassword };
}

export function decodeNineRouterTestResult(value: unknown): NineRouterTestResult {
  if (
    !isDynamicRecord(value) ||
    !isOneOf(NINE_ROUTER_TEST_STATUSES, value.status) ||
    !Array.isArray(value.models) ||
    value.models.length > NINE_ROUTER_LIMITS.models ||
    !value.models.every(isString)
  )
    throw new Error("Invalid 9Router test result.");
  return { status: value.status, models: value.models };
}

export const RESET_SCHEDULE_MODES = ["exhausted", "beforeExpiry", "at"] as const;
export type ResetScheduleMode = (typeof RESET_SCHEDULE_MODES)[number];

export const RESET_OUTCOMES = ["reset", "unavailable", "checkBeforeRetry", "missed", "failed"] as const;
export type ResetOutcome = (typeof RESET_OUTCOMES)[number];

export interface ResetSchedule {
  connectionId: string;
  mode: ResetScheduleMode;
  at: number | null;
}

export interface ResetResult {
  connectionId: string;
  outcome: ResetOutcome;
  finishedAt: number;
}

export interface ResetSchedules {
  schedules: ResetSchedule[];
  results: ResetResult[];
}

export interface ResetCardTarget {
  connectionId: string;
}

const isTime = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;

export function isResetConnectionId(value: unknown): value is string {
  return isString(value) && /^[a-zA-Z0-9_-]{1,128}$/u.test(value);
}

export function isResetSchedule(value: unknown): value is ResetSchedule {
  return (
    isDynamicRecord(value) &&
    isResetConnectionId(value.connectionId) &&
    isOneOf(RESET_SCHEDULE_MODES, value.mode) &&
    (value.at === null || isTime(value.at)) &&
    (value.mode === "exhausted" || value.at !== null)
  );
}

export function isResetResult(value: unknown): value is ResetResult {
  return (
    isDynamicRecord(value) &&
    isResetConnectionId(value.connectionId) &&
    isOneOf(RESET_OUTCOMES, value.outcome) &&
    isTime(value.finishedAt)
  );
}

export function decodeResetSchedules(value: unknown): ResetSchedules {
  if (
    !isDynamicRecord(value) ||
    !Array.isArray(value.schedules) ||
    !value.schedules.every(isResetSchedule) ||
    !Array.isArray(value.results) ||
    !value.results.every(isResetResult)
  )
    throw new Error("Invalid reset schedules.");
  return { schedules: value.schedules, results: value.results };
}
