import { NINE_ROUTER_LIMITS, type SaveNineRouterInput, type TestNineRouterInput } from "@openbot/contracts/ipc";
import { isDynamicRecord, isString } from "@openbot/contracts/runtime-values";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { NineRouterSettingsService } from "../nine-router-settings";
import { handler, type IpcGroupHandlers, payloadHandler } from "./define-ipc-group";

function parseNineRouterInput(value: unknown): TestNineRouterInput {
  if (!isDynamicRecord(value) || !isString(value.url) || value.url.length > NINE_ROUTER_LIMITS.url)
    throw new Error("A 9Router address is required.");
  if (value.password === undefined) return { url: value.url };
  if (!isString(value.password) || value.password.length > NINE_ROUTER_LIMITS.password)
    throw new Error("The 9Router password is not valid.");
  return { url: value.url, password: value.password };
}

export function nineRouterIpcHandlers(settings: NineRouterSettingsService): Pick<IpcGroupHandlers, "nineRouter"> {
  return {
    nineRouter: {
      get: handler(() => settings.get()),
      save: payloadHandler(parseNineRouterInput, (input: SaveNineRouterInput) => runCauseEffect(settings.save(input))),
      test: payloadHandler(parseNineRouterInput, (input) => settings.test(input)),
    },
  };
}
