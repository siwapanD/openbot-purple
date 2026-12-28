import {
  type ChannelMessage,
  type ChannelTask,
  type ConversationMessage,
  type SharedNote,
  WORK_REPORT_NOTE_LIMIT,
  WORK_REPORT_RESULT_LIMIT,
  WORK_REPORT_SKILL_LIMIT,
  WORK_REPORT_STEP_LIMIT,
  WORK_REPORT_TEXT_LIMIT,
  type WorkReport,
  type WorkReportStep,
} from "@openbot/contracts/ipc";
import { markdownPreviewText } from "@openbot/contracts/markdown-preview-text";
import { sharedNoteFinder, sharedNoteLinks } from "@openbot/contracts/shared-note-links";
import { groupState, workTitle } from "./channel-board";
import { isTaskAnswer } from "./channel-history";

const NOTE_FILE = /(?:^|[/\\])Notes[/\\]([^\n"'`<>|*?]+?\.md)\b/giu;
const ANSWER_TYPES: ReadonlySet<string | undefined> = new Set([undefined, "final_answer"]);

export interface LoadedSkill {
  agentId: string;
  skill: string;
}

interface WorkSources {
  notes: readonly SharedNote[];
  skillsOfTurns: (turnIds: readonly string[]) => readonly LoadedSkill[];
}

export function agentWorkReport(
  agentId: string,
  messages: readonly ConversationMessage[],
  activeTurnId: string | null,
  sources: WorkSources,
): WorkReport {
  const answers = messages.filter(isAnswer);
  const skills = sources.skillsOfTurns(turnsOf(messages)).filter((loaded) => loaded.agentId === agentId);
  return {
    result: workResult(agentId, answers.at(-1)?.text),
    steps: agentSteps(agentId, messages, activeTurnId).slice(-WORK_REPORT_STEP_LIMIT),
    skills: groupedSkills(skills),
    notes: usedNotes(messages, sources.notes),
  };
}

export function channelWorkReport(
  work: readonly ChannelTask[],
  messages: readonly ChannelMessage[],
  assignmentTurns: readonly string[],
  agentNames: readonly string[],
  sources: WorkSources,
): WorkReport {
  const taskIds = new Set(work.map((task) => task.id));
  const requestIds = new Set(work.map((task) => task.requestMessageId));
  const workMessages = messages.filter(
    (message) => requestIds.has(message.id) || (message.taskId !== null && taskIds.has(message.taskId)),
  );
  const answerOf = (task: ChannelTask) => workMessages.findLast((message) => isTaskAnswer(message, task.id));
  const roots = work.filter((task) => task.parentTaskId === null).map(answerOf);
  const last = latest(roots) ?? latest(work.map(answerOf));
  const owners = new Set(work.flatMap((task) => (task.ownerAgentId ? [task.ownerAgentId] : [])));
  const plain = workMessages.map(({ message }) => message);
  return {
    result: workResult(last?.author.id ?? null, last?.message.text),
    steps: work.slice(0, WORK_REPORT_STEP_LIMIT).map((task) => ({
      id: task.id,
      agentId: task.ownerAgentId,
      title: workTitle(task.instruction, agentNames),
      state: groupState([task]),
      text: stepText(answerOf(task)?.message.text ?? task.error ?? ""),
    })),
    skills: groupedSkills(
      sources
        .skillsOfTurns([...new Set([...turnsOf(plain), ...assignmentTurns])])
        .filter((loaded) => owners.has(loaded.agentId)),
    ),
    notes: usedNotes(plain, sources.notes),
  };
}

function latest(messages: readonly (ChannelMessage | undefined)[]): ChannelMessage | undefined {
  return messages
    .filter((message) => message !== undefined)
    .reduce<ChannelMessage | undefined>(
      (newest, message) => (newest && newest.sequence > message.sequence ? newest : message),
      undefined,
    );
}

function isAnswer(message: ConversationMessage): boolean {
  return message.author === "assistant" && ANSWER_TYPES.has(message.itemType) && message.text.trim() !== "";
}

function agentSteps(
  agentId: string,
  messages: readonly ConversationMessage[],
  activeTurnId: string | null,
): WorkReportStep[] {
  const steps: WorkReportStep[] = [];
  for (const message of messages) {
    if (message.author === "user" && message.text.trim()) {
      const queued = message.delivery?.status === "queued";
      steps.push({
        id: message.id,
        agentId,
        title: workTitle(message.text, []),
        state: queued ? "queued" : activeTurnId === null ? "stopped" : "working",
        text: "",
      });
      continue;
    }
    const step = steps.at(-1);
    if (!step || !isAnswer(message)) continue;
    step.text = stepText(message.text);
    step.state = answerState(message, activeTurnId);
  }
  return steps;
}

function answerState(message: ConversationMessage, activeTurnId: string | null): WorkReportStep["state"] {
  if (message.status === "streaming" || (activeTurnId !== null && message.turnId === activeTurnId)) return "working";
  if (message.status === "failed") return "failed";
  return message.status === "interrupted" ? "stopped" : "completed";
}

function workResult(agentId: string | null, text: string | undefined): WorkReport["result"] {
  const shown = text?.trim();
  if (!shown) return null;
  return {
    agentId,
    text: shown.slice(0, WORK_REPORT_RESULT_LIMIT),
    truncated: shown.length > WORK_REPORT_RESULT_LIMIT,
  };
}

function stepText(text: string): string {
  const plain = markdownPreviewText(text.slice(0, WORK_REPORT_RESULT_LIMIT));
  return plain.length > WORK_REPORT_TEXT_LIMIT ? `${plain.slice(0, WORK_REPORT_TEXT_LIMIT - 1)}…` : plain;
}

function turnsOf(messages: readonly ConversationMessage[]): string[] {
  return [...new Set(messages.flatMap((message) => (message.turnId ? [message.turnId] : [])))];
}

function groupedSkills(loaded: readonly LoadedSkill[]): WorkReport["skills"] {
  const skills = new Map<string, Set<string>>();
  for (const { agentId, skill } of loaded) {
    const agents = skills.get(skill) ?? new Set();
    agents.add(agentId);
    skills.set(skill, agents);
  }
  return [...skills].slice(0, WORK_REPORT_SKILL_LIMIT).map(([name, agentIds]) => ({ name, agentIds: [...agentIds] }));
}

function usedNotes(messages: readonly ConversationMessage[], notes: readonly SharedNote[]): string[] {
  if (notes.length === 0) return [];
  const find = sharedNoteFinder(notes);
  const used = new Set<string>();
  for (const { text } of messages) {
    const targets = [
      ...sharedNoteLinks(text),
      ...[...text.matchAll(NOTE_FILE)].flatMap(([, path]) => (path ? [path.replaceAll("\\", "/")] : [])),
    ];
    for (const target of targets) {
      const note = find(target);
      if (note) used.add(note.path);
      if (used.size === WORK_REPORT_NOTE_LIMIT) return [...used];
    }
  }
  return [...used];
}
