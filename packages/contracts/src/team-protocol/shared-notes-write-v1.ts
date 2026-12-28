import { isDynamicRecord } from "../runtime-values";
import { type AdminDecoder, adminRoute, fields, nullable, type OptionalRouteCodec, string } from "./admin-wire";

export const SHARED_NOTES_WRITE_CAPABILITY = "shared-notes-write-v1";
export const SHARED_NOTES_WRITE_ROUTES = { save: "/v1/shared-notes/save" } as const;

const path = string(4_096);
const time = string(160);
const REQUEST = { path, body: string(200_000), expectedUpdatedAt: nullable(time) };

const request: AdminDecoder = (value) => {
  if (!isDynamicRecord(value) || Object.keys(value).some((key) => !Object.hasOwn(REQUEST, key)))
    throw new Error("Invalid shared note save request.");
  return fields(REQUEST)(value);
};

export const SHARED_NOTES_WRITE_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [SHARED_NOTES_WRITE_ROUTES.save, adminRoute(request, fields({ path, updatedAt: time }))],
]);
