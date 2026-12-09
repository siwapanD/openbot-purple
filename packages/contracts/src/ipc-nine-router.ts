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
