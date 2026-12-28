import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import { parseSaveSharedNote } from "@openbot/contracts/ipc";
import { SHARED_NOTES_CAPABILITY, SHARED_NOTES_ROUTES } from "@openbot/contracts/team-protocol/shared-notes-v1";
import {
  SHARED_NOTES_WRITE_CAPABILITY,
  SHARED_NOTES_WRITE_ROUTES,
} from "@openbot/contracts/team-protocol/shared-notes-write-v1";
import { sourceText } from "@openbot/i18n/source";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { TeamApiAgents } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAdmin, stringField } from "./request-helpers";
import { rethrowWorkspacePathError } from "./route-workspace-directory";

export async function routeSharedNotes(
  context: TeamApiRequestContext,
  agents: Pick<TeamApiAgents, "listSharedNotes" | "readSharedNote" | "saveSharedNote">,
): Promise<RouteOutcome> {
  const { method, url, capabilities, member, request, json } = context;
  const { pathname } = url;
  if (method === "POST" && pathname === SHARED_NOTES_WRITE_ROUTES.save) {
    if (!capabilities.has(SHARED_NOTES_WRITE_CAPABILITY))
      throw new HttpError(400, sourceText("error.backend.sharedNotesWriteUnsupported"));
    requireAdmin(member);
    const note = parseSaveSharedNote(await readJson(request));
    return json(200, await runCauseEffect(agents.saveSharedNote(note)).catch(rethrowWorkspacePathError));
  }
  if (method !== "POST" || (pathname !== SHARED_NOTES_ROUTES.list && pathname !== SHARED_NOTES_ROUTES.read))
    return "unmatched";
  if (!capabilities.has(SHARED_NOTES_CAPABILITY))
    throw new HttpError(400, sourceText("error.backend.sharedNotesRemoteUnsupported"));
  if (pathname === SHARED_NOTES_ROUTES.list)
    return json(200, await runCauseEffect(agents.listSharedNotes()).catch(rethrowWorkspacePathError));
  const path = stringField(await readJson(request), "path", false, INPUT_LIMITS.path);
  return json(200, await runCauseEffect(agents.readSharedNote(path)).catch(rethrowWorkspacePathError));
}
