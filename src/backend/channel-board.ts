import { expandAttachmentReferences } from "@openbot/contracts/attachment-references";
import {
  CHANNEL_BOARD_PART_LIMIT,
  CHANNEL_BOARD_TASK_LIMIT,
  CHANNEL_BOARD_TITLE_LIMIT,
  type ChannelBoardPart,
  type ChannelBoardState,
  type ChannelBoardTask,
  type ChannelTask,
} from "@openbot/contracts/ipc";
import { markdownPreviewText } from "@openbot/contracts/markdown-preview-text";
import { plainTaskTitle } from "@openbot/team-client/agent-tasks";
import { sameRequest } from "./channel-history";
import { isReplyTask } from "./channel-replies";
import type { ChannelStore, ChannelWorkMessage } from "./channel-store";

const REVIEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1_000;

export function channelBoardTasks(
  store: Pick<ChannelStore, "ids" | "get" | "tasks" | "recentWork">,
  shownTasks: (channelId: string, tasks: readonly ChannelTask[]) => readonly ChannelTask[],
  agentNames: readonly string[],
  now = Date.now(),
): ChannelBoardTask[] {
  const names = agentNames
    .map((name) => name.trim())
    .filter(Boolean)
    .sort((left, right) => right.length - left.length);
  return store
    .ids()
    .filter((id) => !store.get(id).archived)
    .flatMap((id) => boardOfChannel(id, shownTasks(id, store.tasks(id)), store.recentWork(id), names, now))
    .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
    .slice(0, CHANNEL_BOARD_TASK_LIMIT);
}

export function channelRequestRoots(tasks: readonly ChannelTask[], taskId: string): ChannelTask[] {
  const roots = tasks.filter((task) => task.parentTaskId === null && task.state !== "cancelled");
  return requestGroups(roots).find((group) => group.some((task) => task.id === taskId)) ?? [];
}

export function channelRequestTasks(tasks: readonly ChannelTask[], roots: readonly ChannelTask[]): ChannelTask[] {
  const rootIds = new Set(roots.map((task) => task.id));
  return tasks.filter((task) => rootIds.has(task.rootTaskId) && task.state !== "cancelled" && !isReplyTask(task));
}

function requestGroups(roots: readonly ChannelTask[]): ChannelTask[][] {
  const groups: ChannelTask[][] = [];
  for (const root of roots) {
    const group = groups.find((entries) => entries.some((entry) => sameRequest(entry, root)));
    if (group) group.push(root);
    else groups.push([root]);
  }
  return groups;
}

function boardOfChannel(
  channelId: string,
  tasks: readonly ChannelTask[],
  messages: readonly ChannelWorkMessage[],
  names: readonly string[],
  now: number,
): ChannelBoardTask[] {
  const roots = tasks.filter((task) => task.parentTaskId === null && task.state !== "cancelled");
  return requestGroups(roots).flatMap((group) => {
    const first = group[0];
    const work = channelRequestTasks(tasks, group);
    const agentIds = [...new Set(work.flatMap((task) => (task.ownerAgentId ? [task.ownerAgentId] : [])))];
    const title = first ? workTitle(first.instruction, names) : "";
    if (!first || !title || (!group.some((task) => task.board) && agentIds.length < 2)) return [];
    const updatedAt = lastWorkAt(work, messages);
    if (updatedAt === null) return [];
    const state = groupState(work);
    return [
      {
        id: first.id,
        channelId,
        title,
        state: isPassed(group, state, now - updatedAt > REVIEW_WINDOW_MS) ? "passed" : state,
        agentIds,
        parts: (group.length > 1 ? work : work.filter((task) => task.parentTaskId !== null))
          .slice(0, CHANNEL_BOARD_PART_LIMIT)
          .map((task) => boardPart(task, names)),
        updatedAt: new Date(updatedAt).toISOString(),
      },
    ];
  });
}

function boardPart(task: ChannelTask, names: readonly string[]): ChannelBoardPart {
  return {
    id: task.id,
    agentId: task.ownerAgentId,
    title: workTitle(task.instruction, names),
    state: groupState([task]),
  };
}

export function workTitle(instruction: string, names: readonly string[]): string {
  const text = expandAttachmentReferences(instruction);
  const title = withoutTypedAddress(plainTaskTitle(text), names) || text;
  return markdownPreviewText(title).replace(/\s+/gu, " ").trim().slice(0, CHANNEL_BOARD_TITLE_LIMIT);
}

function withoutTypedAddress(text: string, names: readonly string[]): string {
  let rest = text.trimStart();
  while (rest.startsWith("@")) {
    const typed = rest.slice(1);
    const name = names.find(
      (candidate) =>
        typed.toLowerCase().startsWith(candidate.toLowerCase()) &&
        !/^[\p{L}\p{N}_'’-]/u.test(typed.slice(candidate.length)),
    );
    if (!name) break;
    rest = typed.slice(name.length).replace(/^[\s,&:]+/u, "");
  }
  return rest;
}

function lastWorkAt(work: readonly ChannelTask[], messages: readonly ChannelWorkMessage[]): number | null {
  const taskIds = new Set(work.map((task) => task.id));
  const requestIds = new Set(work.map((task) => task.requestMessageId));
  const times = messages
    .filter((message) => requestIds.has(message.id) || (message.taskId !== null && taskIds.has(message.taskId)))
    .map((message) => Date.parse(message.createdAt))
    .filter(Number.isFinite);
  return times.length > 0 ? Math.max(...times) : null;
}

export function groupState(work: readonly ChannelTask[]): Exclude<ChannelBoardState, "passed"> {
  const has = (state: ChannelTask["state"]) => work.some((task) => task.state === state);
  if (has("running")) return "working";
  if (has("queued")) return work.every((task) => task.state === "queued") ? "queued" : "working";
  if (work.some((task) => task.state === "waiting" && task.retry?.at != null)) return "working";
  if (has("failed")) return "failed";
  if (has("paused")) return "stopped";
  return has("waiting") ? "working" : "completed";
}

function isPassed(roots: readonly ChannelTask[], state: ChannelBoardState, old: boolean): boolean {
  if (state === "queued" || state === "working") return false;
  const reviewed = roots.filter((task) => task.review?.revision === task.revision);
  if (reviewed.length === 0) return old;
  return reviewed.length === roots.length && reviewed.every((task) => task.review?.passed);
}
