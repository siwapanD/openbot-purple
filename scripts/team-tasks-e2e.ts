import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { ChannelBoardTask } from "@openbot/contracts/ipc";
import { resolveLocale, translateFor } from "@openbot/i18n";
import { argument, ChannelClient, connectChannelE2e, waitFor, writeReport } from "./channel-e2e-support";

const NAME = "team-tasks-e2e";
const OUT = resolve(import.meta.dirname, `../.openbot-build/${NAME}`);
mkdirSync(OUT, { recursive: true });
const UI_WAIT_MS = 15_000;
const WORK_WAIT_MS = 300_000;
const tag = `e2e-${crypto.randomUUID().slice(0, 8)}`;
const agentIds = argument("agents")?.split(",") ?? [];
assert.ok(agentIds.length >= 2, "Pass --agents=<id>,<id> of two agents whose providers are signed in.");

const report: {
  tag: string;
  steps: string[];
  boards: Record<string, ChannelBoardTask>;
  screenshots: string[];
  pageErrors: string[];
  passed: boolean;
  error?: string;
} = { tag, steps: [], boards: {}, screenshots: [], pageErrors: [], passed: false };
const session = await connectChannelE2e(NAME);
const { page } = session;
const client = new ChannelClient(page);
const language = await page.evaluate(() => document.documentElement.lang);
const text = translateFor(resolveLocale("system", language));
page.on("pageerror", (error) => report.pageErrors.push(error.stack ?? error.message));

const literal = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const tasksPage = page.locator(".tasks-page");
const SECTIONS = {
  needsYou: text("conversation.tasks.section.needsYou"),
  done: text("conversation.tasks.section.done"),
};
const card = (id: keyof typeof SECTIONS, title: string) =>
  tasksPage
    .getByRole("region", { name: new RegExp(`^${literal(SECTIONS[id])}`) })
    .getByRole("article", { name: new RegExp(literal(title)) });

async function step(label: string, action: () => Promise<void>): Promise<void> {
  await action();
  report.steps.push(label);
}

async function screenshot(name: string): Promise<void> {
  const path = resolve(OUT, `${name}.png`);
  await page.screenshot({ path });
  report.screenshots.push(path);
}

async function openBoard(): Promise<void> {
  await page
    .getByRole("button", { name: new RegExp(`^${literal(text("app.rail.tasks"))}`) })
    .first()
    .click();
  await tasksPage.waitFor({ timeout: UI_WAIT_MS });
  await tasksPage.getByRole("tab", { name: text("conversation.tasks.tab.board"), exact: true }).click();
}

async function chooseTeam(name: string): Promise<void> {
  const tab = tasksPage.locator(".tasks-team-tabs").getByRole("tab", { name, exact: true });
  const picker = tasksPage.getByRole("button", {
    name: new RegExp(`^${literal(text("conversation.tasks.team.show"))}`),
  });
  await tab.or(picker).first().waitFor({ timeout: UI_WAIT_MS });
  if (await tab.count()) return tab.click();
  await picker.click();
  await page.getByRole("option", { name, exact: true }).click();
}

async function readCard(title: string): Promise<ChannelBoardTask | undefined> {
  const board = await page.evaluate(() => window.openbot.agent.listChannelBoard());
  return board.tasks.find((task) => task.title.includes(title));
}

const reviewReady = (task: ChannelBoardTask | undefined) =>
  task !== undefined && task.state !== "queued" && task.state !== "working";

async function finished(title: string): Promise<ChannelBoardTask> {
  const task = await waitFor(page, `${title} ends`, () => readCard(title), reviewReady, WORK_WAIT_MS);
  assert.ok(task);
  return task;
}

async function start(work: string): Promise<void> {
  await tasksPage.locator(".tasks-page-composer").getByRole("textbox").first().click();
  await page.keyboard.insertText(work);
  await page.getByRole("button", { name: text("conversation.tasks.page.start"), exact: true }).click();
}

try {
  await page.bringToFront();
  const agents = await client.agents();
  const members = agentIds.map((id) => {
    const agent = agents.find((candidate) => candidate.id === id);
    assert.ok(agent, `Unknown agent: ${id}`);
    return agent;
  });
  const [lead, second] = members;
  assert.ok(lead && second);
  const channel = await client.create(`Team ${tag}`, agentIds, lead.id);

  await step("choose the team on the board", async () => {
    await openBoard();
    await chooseTeam(channel.name);
    await tasksPage
      .getByRole("button", {
        name: `${text("conversation.tasks.team.assign")}: ${channel.name}`,
        exact: true,
      })
      .waitFor({ timeout: UI_WAIT_MS });
  });

  const named = `Reply with one short sentence about rivers. Do not use tools. (${tag}-named)`;
  await step("start work for two named agents, which is one card with both agents", async () => {
    await start(`${members.map((member) => `@${member.name}`).join(" ")} ${named}`);
    const task = await finished(`${tag}-named`);
    report.boards.named = task;
    assert.equal(task.state, "completed");
    assert.deepEqual([...task.agentIds].sort(), [...agentIds].sort());
    await card("needsYou", `${tag}-named`).waitFor({ timeout: UI_WAIT_MS });
    await screenshot("1-awaiting-review");
  });

  await step("send feedback, and both agents work again on the same card", async () => {
    const before = await readCard(`${tag}-named`);
    const open = card("needsYou", `${tag}-named`);
    await open.getByRole("button", { name: text("conversation.tasks.review.revise"), exact: true }).click();
    await page.keyboard.insertText("Write the sentence about lakes instead. Do not use tools.");
    await open.getByRole("button", { name: text("conversation.tasks.review.send"), exact: true }).click();
    await waitFor(
      page,
      "the work starts again",
      () => readCard(`${tag}-named`),
      (task) => task?.state === "queued" || task?.state === "working",
      UI_WAIT_MS,
    );
    await screenshot("2-working-again");
    const after = await finished(`${tag}-named`);
    report.boards.revised = after;
    assert.equal(after.id, before?.id);
    assert.equal(after.state, "completed");
    const { messages } = await client.read(channel.id);
    const feedbackAt = messages.findLastIndex((message) => message.author.kind === "member");
    const authors = new Set(
      messages
        .slice(feedbackAt)
        .filter((message) => message.author.kind === "agent")
        .map((message) => message.author.id),
    );
    assert.deepEqual([...authors].sort(), [...agentIds].sort(), "Each agent answers the feedback.");
  });

  await step("pass the work, which moves the card to Done", async () => {
    await card("needsYou", `${tag}-named`)
      .getByRole("button", { name: text("conversation.tasks.review.pass"), exact: true })
      .click();
    await card("done", `${tag}-named`).waitFor({ timeout: UI_WAIT_MS });
    assert.equal((await readCard(`${tag}-named`))?.state, "passed");
  });

  await step("start work with nobody named, and the lead divides it", async () => {
    await start(
      `Each member of this team: write one short sentence of feedback on the name River Notes from your own role. Do not use tools. (${tag}-lead)`,
    );
    const task = await finished(`${tag}-lead`);
    report.boards.lead = task;
    assert.equal(task.state, "completed");
    assert.ok(task.agentIds.length >= 1);
    await screenshot("3-lead-divided");
  });

  await step("the card shows who did what, and its dialog opens the channel", async () => {
    await card("needsYou", `${tag}-lead`)
      .getByRole("button", { name: new RegExp(literal(`${tag}-lead`)) })
      .first()
      .click();
    const detail = page.getByRole("dialog", { name: new RegExp(literal(`${tag}-lead`)) });
    await detail
      .getByRole("region", { name: text("conversation.tasks.detail.result"), exact: true })
      .waitFor({ timeout: UI_WAIT_MS });
    const steps = detail.getByRole("region", { name: text("conversation.tasks.detail.steps"), exact: true });
    await steps.getByRole("listitem").first().waitFor({ timeout: UI_WAIT_MS });
    await screenshot("4-detail");
    await detail.getByRole("button", { name: text("conversation.tasks.detail.conversation"), exact: true }).click();
    await tasksPage.waitFor({ state: "detached", timeout: UI_WAIT_MS });
    await page
      .getByText(new RegExp(literal(`${tag}-lead`)))
      .first()
      .waitFor({ timeout: UI_WAIT_MS });
    await screenshot("5-channel");
  });

  assert.deepEqual(report.pageErrors, []);
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  await screenshot("failure").catch(() => undefined);
  process.exitCode = 1;
} finally {
  await client.cleanup();
  process.stdout.write(`${writeReport(NAME, report)}\n${report.passed ? "passed" : report.error}\n`);
  await session.close();
}
