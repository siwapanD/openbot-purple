import {
  isResetConnectionId,
  isResetSchedule,
  NINE_ROUTER_LIMITS,
  type ResetCardTarget,
  type ResetSchedule,
  type SaveNineRouterInput,
  type TestNineRouterInput,
} from "@openbot/contracts/ipc";
import { isDynamicRecord, isString } from "@openbot/contracts/runtime-values";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { NineRouterSettingsService } from "../nine-router-settings";
import type { ResetCardScheduleService } from "../reset-card-schedules";
import { handler, type IpcGroupHandlers, payloadHandler } from "./define-ipc-group";

function parseNineRouterInput(value: unknown): TestNineRouterInput {
  if (!isDynamicRecord(value) || !isString(value.url) || value.url.length > NINE_ROUTER_LIMITS.url)
    throw new Error("A 9Router address is required.");
  if (value.password === undefined) return { url: value.url };
  if (!isString(value.password) || value.password.length > NINE_ROUTER_LIMITS.password)
    throw new Error("The 9Router password is not valid.");
  return { url: value.url, password: value.password };
}

function parseResetSchedule(value: unknown): ResetSchedule {
  if (!isResetSchedule(value)) throw new Error("The reset schedule is not valid.");
  return { connectionId: value.connectionId, mode: value.mode, at: value.at };
}

function parseResetTarget(value: unknown): ResetCardTarget {
  if (!isDynamicRecord(value) || !isResetConnectionId(value.connectionId))
    throw new Error("A 9Router account is required.");
  return { connectionId: value.connectionId };
}

export function nineRouterIpcHandlers(
  settings: NineRouterSettingsService,
  resets: ResetCardScheduleService,
): Pick<IpcGroupHandlers, "nineRouter"> {
  return {
    nineRouter: {
      get: handler(() => settings.get()),
      save: payloadHandler(parseNineRouterInput, (input: SaveNineRouterInput) => runCauseEffect(settings.save(input))),
      test: payloadHandler(parseNineRouterInput, (input) => settings.test(input)),
      resetSchedules: handler(() => resets.get()),
      scheduleReset: payloadHandler(parseResetSchedule, (input) => resets.schedule(input)),
      cancelReset: payloadHandler(parseResetTarget, (input) => resets.cancel(input.connectionId)),
      resetNow: payloadHandler(parseResetTarget, (input) => resets.resetNow(input.connectionId)),
    },
  };
}
