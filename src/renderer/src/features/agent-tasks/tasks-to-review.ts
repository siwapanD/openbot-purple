import { isAgentTaskListed, taskNeedsYou } from "@openbot/team-client/agent-tasks";
import { createEffect, createMemo, untrack } from "solid-js";
import type { AgentTasks } from "./agent-tasks-state";

export function createTasksToReview(input: {
  tasks: () => AgentTasks | undefined;
  agents: () => readonly { id: string }[];
  active: () => boolean;
}): () => number {
  const requested = new Set<string>();
  let queue = Promise.resolve();
  createEffect(
    () => {
      const tasks = input.tasks();
      if (!input.active() || !tasks?.available()) return;
      return { tasks, ids: input.agents().map((agent) => agent.id) };
    },
    (pending) => {
      if (!pending) return;
      for (const id of pending.ids) {
        if (requested.has(id)) continue;
        requested.add(id);
        queue = queue.then(async () => {
          if (!untrack(() => pending.tasks.snapshot(id))) await pending.tasks.loadTasks(id);
        });
      }
    },
  );
  return createMemo(() => {
    const tasks = input.tasks();
    if (!tasks?.available()) return 0;
    return input
      .agents()
      .flatMap((agent) => tasks.snapshot(agent.id)?.tasks ?? [])
      .filter((task) => isAgentTaskListed(task) && taskNeedsYou(task)).length;
  });
}
