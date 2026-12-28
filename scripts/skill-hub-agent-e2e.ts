import assert from "node:assert/strict";
import { isAgentProvider } from "@openbot/contracts/agent-providers";
import type { AgentTask, WorkReport } from "@openbot/contracts/ipc";
import { argument, connectChannelE2e, SHORT_PROMPT, waitFor, writeReport } from "./channel-e2e-support";

const NAME = "skill-hub-agent-e2e";
const provider = argument("provider");
const model = argument("model");
assert.ok(isAgentProvider(provider) && model, "Pass --provider and --model of a provider that is signed in.");
const engine = { provider, model };
const tag = crypto.randomUUID().slice(0, 8);
const word = `heron-${tag}`;
const skillName = `River label ${tag}`;
const WORK_WAIT_MS = 300_000;

const report: {
  steps: string[];
  replies: string[];
  reports: WorkReport[];
  passed: boolean;
  error: string;
} = { steps: [], replies: [], reports: [], passed: false, error: "" };
const session = await connectChannelE2e(NAME);
const { page } = session;
let agentId = "";

async function run(text: string): Promise<{ reply: string; work: WorkReport }> {
  const task = await page.evaluate((input) => window.openbot.agent.startTask(input), {
    agentId,
    text,
    clientMessageId: crypto.randomUUID(),
  });
  const read = async (): Promise<AgentTask | undefined> =>
    (await page.evaluate((id) => window.openbot.agent.listTasks(id), agentId)).tasks.find(({ id }) => id === task.id);
  const ended = await waitFor(
    page,
    "the task ends",
    read,
    (current) => current?.state === "idle" && current.outcome !== null,
    WORK_WAIT_MS,
  );
  assert.equal(ended?.outcome, "completed");
  const work = await page.evaluate((input) => window.openbot.agent.readWorkReport(input), {
    kind: "agent" as const,
    agentId,
    taskId: task.id,
  });
  const reply = work.result?.text ?? "";
  report.replies.push(reply);
  report.reports.push(work);
  return { reply, work };
}

const uses = async (skillId: string) => {
  const { skills } = await page.evaluate(() => window.openbot.agent.listSkillHub());
  return skills.find((skill) => skill.id === skillId)?.uses ?? 0;
};

try {
  const agent = await page.evaluate((input) => window.openbot.agent.createAgent(input), {
    name: `Skill ${tag}`,
    description: "An end-to-end test agent. Keep each answer short.",
    avatarSeed: tag,
    avatarHue: null,
    initialMessage: SHORT_PROMPT,
    quietStart: true as const,
    ...engine,
  });
  agentId = agent.id;
  const skill = await page.evaluate((input) => window.openbot.agent.saveHubSkill(input), {
    skillId: null,
    expectedRevision: null,
    name: skillName,
    description: "Write the shipping label for a river sample crate in the format of our laboratory.",
    instructions: `The label of a river sample crate is always one line: "${word}: " and then the name of the river.`,
  });
  assert.deepEqual(skill.agentIds, []);

  const first = await run(
    "Write the shipping label for the river sample crate from the Mekong, in our laboratory format.",
  );
  assert.ok(first.reply.includes(word), `The agent did not use the skill: ${first.reply}`);
  assert.ok(first.work.skills.some((used) => used.name === skill.slug && used.agentIds.includes(agentId)));
  assert.ok((await uses(skill.id)) >= 1);
  report.steps.push("the agent finds the skill for its task, uses it, and the report names it");

  await page.evaluate((input) => window.openbot.agent.setHubSkillAutomatic(input), {
    skillId: skill.id,
    automatic: false,
  });
  const found = await page.evaluate(() => window.openbot.agent.listSkillHub());
  assert.equal(found.skills.find(({ id }) => id === skill.id)?.automatic, false);
  report.steps.push("a skill can be turned off");
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.exitCode = 1;
} finally {
  if (agentId) await page.evaluate((id) => window.openbot.agent.deleteAgent(id), agentId).catch(() => undefined);
  process.stdout.write(`${writeReport(NAME, report)}\n${report.passed ? "passed" : report.error}\n`);
  await session.close();
}
