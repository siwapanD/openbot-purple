import { SHARED_NOTES_CAPABILITY } from "@openbot/contracts/team-protocol/shared-notes-v1";
import { runTeamEffect } from "@openbot/team-client";
import {
  listSharedNotes,
  readSharedNote,
  type TeamApiRequest,
  type TeamRequestError,
} from "@openbot/team-client/team-api-requests";
import { Effect } from "effect";
import type { SharedNotesSource } from "../tasks/shared-notes-state";
import type { WebWorkspace } from "./web-client-context";

export function webSharedNotesSource(
  workspace: Pick<WebWorkspace, "state">,
  hostRequest: (serverId?: string) => TeamApiRequest,
): SharedNotesSource {
  const run = <A>(effect: Effect.Effect<A, TeamRequestError>) =>
    runTeamEffect(effect.pipe(Effect.mapError((error) => error.cause)));
  return {
    available: () => workspace.state.capabilities.includes(SHARED_NOTES_CAPABILITY),
    list: (serverId) => run(listSharedNotes(hostRequest(serverId))),
    read: (path, serverId) => run(readSharedNote(hostRequest(serverId), path)),
  };
}
