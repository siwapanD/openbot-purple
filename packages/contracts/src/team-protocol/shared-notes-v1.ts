import { isDynamicRecord } from "../runtime-values";
import { type AdminDecoder, adminRoute, boolean, fields, list, type OptionalRouteCodec, string } from "./admin-wire";

export const SHARED_NOTES_CAPABILITY = "shared-notes-v1";
export const SHARED_NOTES_ROUTES = {
  list: "/v1/shared-notes/list",
  read: "/v1/shared-notes/read",
} as const;

const only =
  (keys: readonly string[], decode: AdminDecoder): AdminDecoder =>
  (value) => {
    if (!isDynamicRecord(value) || Object.keys(value).some((key) => !keys.includes(key)))
      throw new Error("Invalid shared notes request.");
    return decode(value);
  };

const path = string(4_096);

export const SHARED_NOTES_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [
    SHARED_NOTES_ROUTES.list,
    adminRoute(
      only([], fields({})),
      fields({
        notes: list(fields({ path, updatedAt: string(160), links: list(string(512), 100) }), 1_000),
        truncated: boolean,
      }),
    ),
  ],
  [
    SHARED_NOTES_ROUTES.read,
    adminRoute(only(["path"], fields({ path })), fields({ path, body: string(200_000), truncated: boolean })),
  ],
]);
