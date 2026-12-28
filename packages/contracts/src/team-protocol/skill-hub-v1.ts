import { INPUT_LIMITS } from "../input-limits";
import {
  parseReadHubSkill,
  parseSaveHubSkill,
  parseSetHubSkillAutomatic,
  SKILL_HUB_DESCRIPTION_LIMIT,
  SKILL_HUB_INSTRUCTIONS_LIMIT,
  SKILL_HUB_LIMIT,
  SKILL_HUB_NAME_LIMIT,
} from "../ipc-skill-hub";
import {
  adminRoute,
  boolean,
  count,
  empty,
  fields,
  identifier,
  list,
  type OptionalRouteCodec,
  string,
} from "./admin-wire";

export const SKILL_HUB_CAPABILITY = "skill-hub-v1";
export const SKILL_HUB_ROUTES = {
  list: "/v1/skill-hub/list",
  read: "/v1/skill-hub/read",
  setAutomatic: "/v1/skill-hub/set-automatic",
  save: "/v1/skill-hub/save",
} as const;

const skill = fields({
  id: identifier,
  slug: string(SKILL_HUB_NAME_LIMIT),
  name: string(SKILL_HUB_NAME_LIMIT),
  description: string(SKILL_HUB_DESCRIPTION_LIMIT),
  revision: count,
  updatedAt: string(80),
  automatic: boolean,
  agentIds: list(identifier, INPUT_LIMITS.hostAgents),
  uses: count,
});

export const SKILL_HUB_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [SKILL_HUB_ROUTES.list, adminRoute(empty, fields({ skills: list(skill, SKILL_HUB_LIMIT) }))],
  [
    SKILL_HUB_ROUTES.read,
    adminRoute(
      (value) => ({ ...parseReadHubSkill(value) }),
      fields({
        id: identifier,
        revision: count,
        instructions: string(SKILL_HUB_INSTRUCTIONS_LIMIT),
        truncated: boolean,
        files: list(string(INPUT_LIMITS.path), SKILL_HUB_LIMIT),
      }),
    ),
  ],
  [SKILL_HUB_ROUTES.setAutomatic, adminRoute((value) => ({ ...parseSetHubSkillAutomatic(value) }), empty)],
  [SKILL_HUB_ROUTES.save, adminRoute((value) => ({ ...parseSaveHubSkill(value) }), skill)],
]);
