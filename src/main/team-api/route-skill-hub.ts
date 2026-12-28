import { parseReadHubSkill, parseSaveHubSkill, parseSetHubSkillAutomatic } from "@openbot/contracts/ipc";
import { SKILL_HUB_CAPABILITY, SKILL_HUB_ROUTES } from "@openbot/contracts/team-protocol/skill-hub-v1";
import { sourceText } from "@openbot/i18n/source";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { TeamApiAdmin, TeamApiAgents } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAdmin } from "./request-helpers";

const PATHS: ReadonlySet<string> = new Set(Object.values(SKILL_HUB_ROUTES));

export async function routeSkillHub(
  context: TeamApiRequestContext,
  admin: TeamApiAdmin | undefined,
  agents: Pick<TeamApiAgents, "skillLoadCounts">,
  hiddenAgentIds: ReadonlySet<string>,
): Promise<RouteOutcome> {
  const { method, url, capabilities, member, request, json } = context;
  if (method !== "POST" || !PATHS.has(url.pathname)) return "unmatched";
  const hub = admin?.skills?.hub;
  if (!hub || !capabilities.has(SKILL_HUB_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.skillsUnsupported"));
  requireAdmin(member);
  const body = await readJson(request);
  const withoutHidden = <Skill extends { agentIds: string[] }>(skill: Skill): Skill => ({
    ...skill,
    agentIds: skill.agentIds.filter((agentId) => !hiddenAgentIds.has(agentId)),
  });
  try {
    switch (url.pathname) {
      case SKILL_HUB_ROUTES.read:
        return json(200, await runCauseEffect(hub.read(parseReadHubSkill(body).skillId)));
      case SKILL_HUB_ROUTES.setAutomatic:
        await runCauseEffect(hub.setAutomatic(parseSetHubSkillAutomatic(body)));
        return json(200, {});
      case SKILL_HUB_ROUTES.save:
        return json(
          200,
          withoutHidden(await runCauseEffect(hub.save(parseSaveHubSkill(body), agents.skillLoadCounts()))),
        );
      default: {
        const { skills } = await runCauseEffect(hub.list(agents.skillLoadCounts()));
        return json(200, { skills: skills.map(withoutHidden) });
      }
    }
  } catch (error) {
    if (error instanceof Error && !(error instanceof HttpError)) throw new HttpError(409, error.message);
    throw error;
  }
}
