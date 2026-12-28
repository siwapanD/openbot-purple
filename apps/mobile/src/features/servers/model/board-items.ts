import type { AgentTask, ChannelBoardState, ChannelBoardTask } from "@openbot/contracts/ipc";
import type { MobileTextKey } from "@openbot/i18n/mobile";
import { taskNeedsYou } from "@openbot/team-client/agent-tasks";

export const BOARD_STAGES = ["needsYou", "working", "waiting", "done"] as const;
export type BoardStage = (typeof BOARD_STAGES)[number];

const DONE_SHOWN = 20;

export type BoardWork = { kind: "agent"; task: AgentTask } | { kind: "team"; task: ChannelBoardTask };

export type BoardItem =
  | { kind: "stage"; key: string; stage: BoardStage; count: number }
  | { kind: "work"; key: string; stage: BoardStage; work: BoardWork };

export const TEAM_STATE = {
  queued: { stage: "waiting", text: "mobile.board.state.queued" },
  working: { stage: "working", text: "mobile.board.state.running" },
  completed: { stage: "needsYou", text: "mobile.board.state.completed" },
  failed: { stage: "needsYou", text: "mobile.board.state.failed" },
  stopped: { stage: "needsYou", text: "mobile.board.state.interrupted" },
  passed: { stage: "done", text: "mobile.board.section.done" },
} as const satisfies Record<ChannelBoardState, { stage: BoardStage; text: MobileTextKey }>;

function agentStage(task: AgentTask, waits: boolean): BoardStage {
  if (task.state === "closed") return "done";
  if (taskNeedsYou(task) || (task.state === "running" && waits)) return "needsYou";
  return task.state === "running" ? "working" : "waiting";
}

export function boardItems(
  tasks: readonly AgentTask[],
  teamTasks: readonly ChannelBoardTask[],
  waitsForYou: (task: AgentTask) => boolean,
): BoardItem[] {
  const work = [
    ...tasks.map((task) => ({
      at: Date.parse(task.closedAt ?? task.updatedAt),
      stage: agentStage(task, waitsForYou(task)),
      work: { kind: "agent" as const, task },
    })),
    ...teamTasks.map((task) => ({
      at: Date.parse(task.updatedAt),
      stage: TEAM_STATE[task.state].stage,
      work: { kind: "team" as const, task },
    })),
  ].sort((left, right) => right.at - left.at);
  return BOARD_STAGES.flatMap((stage): BoardItem[] => {
    const inStage = work.filter((entry) => entry.stage === stage);
    if (inStage.length === 0) return [];
    return [
      { kind: "stage", key: stage, stage, count: inStage.length },
      ...inStage.slice(0, stage === "done" ? DONE_SHOWN : undefined).map((entry) => ({
        kind: "work" as const,
        key: `${entry.work.kind}:${entry.work.task.id}`,
        stage,
        work: entry.work,
      })),
    ];
  });
}
