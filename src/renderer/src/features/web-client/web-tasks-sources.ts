import { canAdministerServer } from "@openbot/contracts/ipc";
import { SHARED_NOTES_CAPABILITY } from "@openbot/contracts/team-protocol/shared-notes-v1";
import { SHARED_NOTES_WRITE_CAPABILITY } from "@openbot/contracts/team-protocol/shared-notes-write-v1";
import { SKILL_HUB_CAPABILITY } from "@openbot/contracts/team-protocol/skill-hub-v1";
import { WORK_REPORT_CAPABILITY } from "@openbot/contracts/team-protocol/work-report-v1";
import { runTeamEffect } from "@openbot/team-client";
import {
  listSharedNotes,
  listSkillHub,
  readHubSkill,
  readSharedNote,
  readWorkReport,
  saveHubSkill,
  saveSharedNote,
  setHubSkillAutomatic,
  type TeamApiRequest,
  type TeamRequestError,
} from "@openbot/team-client/team-api-requests";
import { Effect } from "effect";
import type { SharedNotesSource } from "../tasks/shared-notes-state";
import type { SkillHubSource } from "../tasks/skill-hub-state";
import type { WorkReportSource } from "../tasks/work-report-state";
import type { WebWorkspace } from "./web-client-context";

type Workspace = Pick<WebWorkspace, "state">;
type HostRequest = (serverId?: string) => TeamApiRequest;

const run = <A>(effect: Effect.Effect<A, TeamRequestError>) =>
  runTeamEffect(effect.pipe(Effect.mapError((error) => error.cause)));

export function webWorkReportSource(workspace: Workspace, hostRequest: HostRequest): WorkReportSource {
  return {
    available: () => workspace.state.capabilities.includes(WORK_REPORT_CAPABILITY),
    read: (input, serverId) => run(readWorkReport(hostRequest(serverId), input)),
  };
}

export function webSkillHubSource(workspace: Workspace, hostRequest: HostRequest): SkillHubSource {
  return {
    available: () =>
      workspace.state.capabilities.includes(SKILL_HUB_CAPABILITY) && canAdministerServer(workspace.state.host?.role),
    list: (serverId) => run(listSkillHub(hostRequest(serverId))),
    read: (skillId, serverId) => run(readHubSkill(hostRequest(serverId), skillId)),
    setAutomatic: (input, serverId) => run(setHubSkillAutomatic(hostRequest(serverId), input)),
    save: (input, serverId) => run(saveHubSkill(hostRequest(serverId), input)),
  };
}

export function webSharedNotesSource(workspace: Workspace, hostRequest: HostRequest): SharedNotesSource {
  return {
    available: () => workspace.state.capabilities.includes(SHARED_NOTES_CAPABILITY),
    list: (serverId) => run(listSharedNotes(hostRequest(serverId))),
    read: (path, serverId) => run(readSharedNote(hostRequest(serverId), path)),
    writable: () =>
      workspace.state.capabilities.includes(SHARED_NOTES_WRITE_CAPABILITY) &&
      canAdministerServer(workspace.state.host?.role),
    save: (note, serverId) => run(saveSharedNote(hostRequest(serverId), note)),
  };
}
