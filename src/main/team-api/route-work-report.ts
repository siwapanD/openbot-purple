import { canAdministerServer, parseWorkReportInput } from "@openbot/contracts/ipc";
import { WORK_REPORT_CAPABILITY, WORK_REPORT_ROUTES } from "@openbot/contracts/team-protocol/work-report-v1";
import { sourceText } from "@openbot/i18n/source";
import type { ChannelService } from "../../backend/channel-service";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { TeamApiAgents, TeamApiAgentTasks } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAgentLevel, requireListedAgent } from "./request-helpers";
import { NO_HIDDEN_AGENTS, requireVisibleChannel, visibleTasks } from "./route-channels";

export async function routeWorkReport(
  context: TeamApiRequestContext,
  agents: Pick<TeamApiAgents, "readWorkReport">,
  tasks: TeamApiAgentTasks | undefined,
  channels: ChannelService | undefined,
  hiddenAgentIds: ReadonlySet<string>,
): Promise<RouteOutcome> {
  const { method, url, capabilities, member, request, json } = context;
  if (method !== "POST" || url.pathname !== WORK_REPORT_ROUTES.read) return "unmatched";
  if (!tasks || !capabilities.has(WORK_REPORT_CAPABILITY))
    throw new HttpError(400, sourceText("error.backend.workReportUnsupported"));
  const input = parseWorkReportInput(await readJson(request));
  if (input.kind === "agent") {
    if (hiddenAgentIds.has(input.agentId)) throw new HttpError(404, sourceText("error.team.agentNotFound"));
    requireListedAgent(tasks, input.agentId);
    requireAgentLevel(context, input.agentId, "chat");
    return json(200, await runCauseEffect(agents.readWorkReport(input)));
  }
  if (!channels) throw new HttpError(400, sourceText("error.team.channelsUnsupported"));
  const hidden = canAdministerServer(member.role) ? NO_HIDDEN_AGENTS : hiddenAgentIds;
  requireVisibleChannel(channels, input.channelId, hidden);
  return json(
    200,
    await runCauseEffect(
      agents.readWorkReport(input, (channelId, shown) => visibleTasks(channels, channelId, shown, hidden)),
    ),
  );
}
