import type {
  AgentTask,
  ChannelBoardPart,
  ChannelBoardState,
  ChannelBoardTask,
  ChannelSummary,
} from "@openbot/contracts/ipc";
import type { AppTextKey } from "@openbot/i18n";
import { taskNeedsYou, taskTone } from "@openbot/team-client/agent-tasks";
import type { AgentProfile } from "@openbot/ui/data";
import { agentOf } from "@openbot/ui/features/agents/AgentSearchSelect";
import { type AgentTaskWait, agentTaskStatus } from "@openbot/ui/features/conversation/AgentTasks";
import type { TextValue } from "@openbot/ui/text";

export const WORK_STAGES = ["waiting", "working", "needsYou", "closed"] as const;
export type WorkStage = (typeof WORK_STAGES)[number];
export type WorkPhase = "waiting" | "working" | "done" | "failed";
export type WorkTeam = Pick<ChannelSummary, "id" | "name" | "members" | "icon" | "imageUrl">;

export const STAGE_TITLE = {
  waiting: "conversation.tasks.section.waiting",
  working: "conversation.tasks.section.working",
  needsYou: "conversation.tasks.section.needsYou",
  closed: "conversation.tasks.section.done",
} as const satisfies Record<WorkStage, AppTextKey>;

export interface WorkPerson {
  agentId: string;
  name: string;
  agent: AgentProfile | undefined;
  phase: WorkPhase;
}

export interface WorkItem {
  id: string;
  title: string;
  stage: WorkStage;
  status: string;
  tone: "working" | "danger" | "attention" | undefined;
  people: WorkPerson[];
  leadId: string | null;
  owner: string;
  at: string;
  reviewable: boolean;
  wait: AgentTaskWait;
  task: AgentTask | null;
  team: ChannelBoardTask | null;
}

const TEAM_STATE = {
  queued: { stage: "waiting", phase: "waiting", tone: undefined, text: "conversation.tasks.state.queued" },
  working: { stage: "working", phase: "working", tone: "working", text: "conversation.tasks.state.running" },
  completed: { stage: "needsYou", phase: "done", tone: undefined, text: "conversation.tasks.state.completed" },
  failed: { stage: "needsYou", phase: "failed", tone: "danger", text: "conversation.tasks.state.failed" },
  stopped: { stage: "needsYou", phase: "failed", tone: "danger", text: "conversation.tasks.state.interrupted" },
  passed: { stage: "closed", phase: "done", tone: undefined, text: "conversation.tasks.section.done" },
} as const satisfies Record<
  ChannelBoardState,
  { stage: WorkStage; phase: WorkPhase; tone: WorkItem["tone"]; text: AppTextKey }
>;

export const workPhase = (state: ChannelBoardState): WorkPhase => TEAM_STATE[state].phase;

export function agentWorkItem(
  task: AgentTask,
  agents: readonly AgentProfile[],
  wait: AgentTaskWait,
  t: TextValue["t"],
): WorkItem {
  const agent = agentOf(agents, task.agentId);
  const name = agent?.name ?? task.agentId;
  const stage = agentStage(task, wait);
  const tone = wait ? "attention" : taskTone(task);
  return {
    id: task.id,
    title: task.title,
    stage,
    status:
      task.state === "running" && !wait && task.progress
        ? t("conversation.tasks.page.doing", { name, work: task.progress })
        : agentTaskStatus(task, t, wait),
    tone: tone === "attention" && !wait ? undefined : tone,
    people: [{ agentId: task.agentId, name, agent, phase: agentPhase(task) }],
    leadId: task.agentId,
    owner: name,
    at: task.closedAt ?? task.updatedAt,
    reviewable: taskNeedsYou(task),
    wait,
    task,
    team: null,
  };
}

function agentStage(task: AgentTask, wait: AgentTaskWait): WorkStage {
  if (task.state === "closed") return "closed";
  if (taskNeedsYou(task) || (task.state === "running" && wait)) return "needsYou";
  return task.state === "running" ? "working" : "waiting";
}

function agentPhase(task: AgentTask): WorkPhase {
  if (task.state === "running") return "working";
  if (task.outcome === "failed" || task.outcome === "interrupted") return "failed";
  return task.outcome === null ? "waiting" : "done";
}

export function teamWorkItem(
  work: ChannelBoardTask,
  team: WorkTeam | undefined,
  agents: readonly AgentProfile[],
  t: TextValue["t"],
): WorkItem {
  const { stage, tone, text } = TEAM_STATE[work.state];
  const active = work.parts.find((part) => part.state === "working" && part.agentId);
  const nameOf = (id: string) => agentOf(agents, id)?.name ?? id;
  const parts = t("conversation.tasks.team.parts", {
    done: work.parts.filter((part) => part.state === "completed").length,
    total: work.parts.length,
  });
  const status = () => {
    if (active?.agentId && active.title !== work.title)
      return t("conversation.tasks.page.doing", { name: nameOf(active.agentId), work: active.title });
    return work.parts.length > 0 && work.state !== "passed" ? `${t(text)} · ${parts}` : t(text);
  };
  return {
    id: work.id,
    title: work.title,
    stage,
    status: status(),
    tone,
    people: work.agentIds.map((agentId) => ({
      agentId,
      name: nameOf(agentId),
      agent: agentOf(agents, agentId),
      phase: personPhase(
        work.parts.filter((part) => part.agentId === agentId),
        workPhase(work.state),
      ),
    })),
    leadId: active?.agentId ?? work.agentIds[0] ?? null,
    owner: [team?.name, ...work.agentIds.map(nameOf)].filter(Boolean).join(", "),
    at: work.updatedAt,
    reviewable: stage === "needsYou",
    wait: undefined,
    task: null,
    team: work,
  };
}

function personPhase(parts: readonly ChannelBoardPart[], whole: WorkPhase): WorkPhase {
  const phases = parts.map((part) => workPhase(part.state));
  if (phases.length === 0) return whole;
  for (const phase of ["working", "failed", "waiting"] as const) if (phases.includes(phase)) return phase;
  return "done";
}
