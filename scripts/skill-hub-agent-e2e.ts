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
const WORK_WAIT_MS = 420_000;
const DESIGN_TASKS = [
  {
    task: "เลือกสไตล์ ชุดสี และคู่ฟอนต์ให้แดชบอร์ดติดตามงานภายในองค์กร แล้วสรุปพร้อมรหัสสีไม่เกิน 6 บรรทัด",
    slugs: ["ui-ux-pro-max", "impeccable"],
  },
  {
    task: "สร้างไฟล์ settings.html เป็นหน้าตั้งค่าของแอป มีการแจ้งเตือน ธีม และภาษา ออกแบบให้สวยและใช้ง่าย แล้วสรุปสั้น ๆ",
    slugs: ["impeccable", "ui-ux-pro-max"],
  },
  {
    task: "ตรวจไฟล์ settings.html เรื่องการเข้าถึงและ UX แล้วบอกปัญหาพร้อมเลขบรรทัด ยังไม่ต้องแก้",
    slugs: ["web-design-guidelines", "impeccable", "ui-ux-pro-max"],
  },
];

const report: {
  steps: string[];
  replies: string[];
  picks: { task: string; used: string[] }[];
  reports: WorkReport[];
  passed: boolean;
  error: string;
} = { steps: [], replies: [], picks: [], reports: [], passed: false, error: "" };
const session = await connectChannelE2e(NAME);
const { page } = session;
let agentId = "";
let skillId = "";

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
  skillId = skill.id;
  assert.deepEqual(skill.agentIds, []);

  const first = await run(
    "Write the shipping label for the river sample crate from the Mekong, in our laboratory format.",
  );
  assert.ok(first.reply.includes(word), `The agent did not use the skill: ${first.reply}`);
  assert.ok(first.work.skills.some((used) => used.name === skill.slug && used.agentIds.includes(agentId)));
  assert.ok((await uses(skill.id)) >= 1);
  report.steps.push("the agent finds the skill for its task, uses it, and the report names it");

  const hub = await page.evaluate(() => window.openbot.agent.listSkillHub());
  const known = new Set(hub.skills.filter(({ automatic }) => automatic).map(({ slug }) => slug));
  const missed: string[] = [];
  for (const { task, slugs } of DESIGN_TASKS) {
    if (!slugs.some((slug) => known.has(slug))) continue;
    const { work } = await run(task);
    const used = work.skills.map(({ name }) => name);
    report.picks.push({ task, used });
    if (!used.some((name) => slugs.includes(name))) missed.push(task);
  }
  assert.deepEqual(missed, []);
  report.steps.push("the agent picks a design skill that the message does not name");

  const talk = await run("ขอบคุณมาก");
  assert.equal(talk.work.skills.length, 0);
  report.steps.push("small talk uses no skill");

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
  if (skillId)
    await page
      .evaluate((id) => window.openbot.agent.setHubSkillAutomatic({ skillId: id, automatic: false }), skillId)
      .catch(() => undefined);
  if (agentId) await page.evaluate((id) => window.openbot.agent.deleteAgent(id), agentId).catch(() => undefined);
  process.stdout.write(`${writeReport(NAME, report)}\n${report.passed ? "passed" : report.error}\n`);
  await session.close();
}
