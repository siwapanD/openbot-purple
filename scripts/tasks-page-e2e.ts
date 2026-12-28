import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { AgentTask } from "@openbot/contracts/ipc";
import { resolveLocale, translateFor } from "@openbot/i18n";
import { argument, connectChannelE2e, waitFor, writeReport } from "./channel-e2e-support";

const NAME = "tasks-page-e2e";
const OUT = resolve(import.meta.dirname, `../.openbot-build/${NAME}`);
mkdirSync(OUT, { recursive: true });
const UI_WAIT_MS = 15_000;
const agentArgument = argument("agent");
assert.ok(agentArgument, "Pass --agent=<agent id> of an agent whose provider is signed in.");
const agentId: string = agentArgument;
const tag = `e2e-${crypto.randomUUID().slice(0, 8)}`;
const PROMPT = `Reply with the single word ready (${tag}). Do not use tools.`;
const FEEDBACK = "Reply with the word ready and the word done. Do not use tools.";
const FOLLOW_UP = "Reply with the single word again. Do not use tools.";

interface Report {
  agentId: string;
  tag: string;
  taskId?: string;
  steps: string[];
  screenshots: string[];
  pageErrors: string[];
  passed: boolean;
  error?: string;
}

const report: Report = { agentId, tag, steps: [], screenshots: [], pageErrors: [], passed: false };
const session = await connectChannelE2e(NAME);
const { page } = session;
const language = await page.evaluate(() => document.documentElement.lang);
const text = translateFor(resolveLocale("system", language));
page.on("pageerror", (error) => report.pageErrors.push(error.stack ?? error.message));
let taskId: string | null = null;

const literal = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const button = (name: string) => page.getByRole("button", { name, exact: true });
const tasksPage = page.locator(".tasks-page");
const SECTIONS = {
  needsYou: text("conversation.tasks.section.needsYou"),
  queue: text("conversation.tasks.section.waiting"),
  done: text("conversation.tasks.section.done"),
};
const section = (id: keyof typeof SECTIONS) =>
  tasksPage.getByRole("region", { name: new RegExp(`^${literal(SECTIONS[id])}`) });
const row = (scope: ReturnType<typeof section>) => scope.getByRole("button", { name: new RegExp(literal(tag)) });

const card = () => section("needsYou").getByRole("article", { name: new RegExp(literal(tag)) });

const detail = page.getByRole("dialog", { name: new RegExp(literal(tag)) });

async function openConversation(): Promise<void> {
  await detail.waitFor({ timeout: UI_WAIT_MS });
  await detail.getByRole("button", { name: text("conversation.tasks.detail.conversation"), exact: true }).click();
  await detail.waitFor({ state: "detached", timeout: UI_WAIT_MS });
}

async function step(label: string, action: () => Promise<void>): Promise<void> {
  await action();
  report.steps.push(label);
}

async function screenshot(name: string): Promise<void> {
  const path = resolve(OUT, `${name}.png`);
  await page.screenshot({ path });
  report.screenshots.push(path);
}

async function readTask(): Promise<AgentTask | undefined> {
  const snapshot = await page.evaluate((id) => window.openbot.agent.listTasks(id), agentId);
  return snapshot.tasks.find((task) => (taskId ? task.id === taskId : task.title.includes(tag)));
}

async function assistantReplies(): Promise<number> {
  const id = taskId;
  if (!id) return 0;
  const conversation = await page.evaluate((input) => window.openbot.agent.readTask(input), { agentId, taskId: id });
  return conversation.messages.filter((message) => message.author === "assistant" && message.status !== "streaming")
    .length;
}

const agent = await page.evaluate(async (id) => {
  const found = (await window.openbot.agent.listAgents()).find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Unknown agent: ${id}`);
  return { name: found.name };
}, agentId);

try {
  await page.bringToFront();
  const whatsNew = page.getByRole("dialog", { name: text("update.whatsNew.title") });
  if (await whatsNew.isVisible()) {
    await whatsNew.getByRole("button", { name: text("update.whatsNew.done") }).click();
    await whatsNew.waitFor({ state: "detached", timeout: UI_WAIT_MS });
  }

  await step("open the page from the rail", async () => {
    await page
      .getByRole("button", { name: new RegExp(`^${literal(text("app.rail.tasks"))}`) })
      .first()
      .click();
    await tasksPage.waitFor({ timeout: UI_WAIT_MS });
    await tasksPage.getByRole("tab", { name: text("conversation.tasks.tab.board"), exact: true }).click();
  });

  await step("start the task from the page composer", async () => {
    const chooser = tasksPage.locator(".tasks-page-composer-agent").getByRole("button");
    if (!(await chooser.getAttribute("aria-label"))?.endsWith(agent.name)) {
      await chooser.click();
      await page.getByRole("option", { name: agent.name, exact: true }).click();
      await tasksPage
        .locator(".tasks-page-composer-agent")
        .getByRole("button", { name: new RegExp(`${literal(agent.name)}$`) })
        .waitFor({ timeout: UI_WAIT_MS });
    }
    await tasksPage.locator(".tasks-page-composer").getByRole("textbox").first().click();
    await page.keyboard.insertText(PROMPT);
    await button(text("conversation.tasks.page.start")).click();
    await tasksPage.getByRole("button", { name: text("conversation.tasks.page.undo"), exact: true }).waitFor({
      timeout: UI_WAIT_MS,
    });
    await screenshot("1-undo-line");
    await tasksPage.getByRole("button", { name: text("common.open"), exact: true }).click();
    await openConversation();
    const started = await waitFor(
      page,
      "the task reaches the host",
      readTask,
      (task) => task !== undefined,
      UI_WAIT_MS,
    );
    assert.ok(started);
    taskId = started.id;
    report.taskId = started.id;
  });

  const panel = page.getByRole("complementary", {
    name: new RegExp(`^${literal(text("conversation.tasks.panel.label", { title: "" }).trim())}`),
  });
  await step("the panel shows the answer and the task moves to Awaiting review", async () => {
    await panel.waitFor({ timeout: UI_WAIT_MS });
    await waitFor(page, "the first turn ends", readTask, (task) => task?.state === "idle" && task.outcome !== null);
    await row(section("needsYou")).waitFor({ timeout: UI_WAIT_MS });
    await panel.getByText(/ready/i).last().waitFor({ timeout: UI_WAIT_MS });
    await screenshot("2-needs-you-panel");
  });

  await step("a follow-up from the panel runs a second turn", async () => {
    const before = await assistantReplies();
    await panel.getByRole("textbox").first().click();
    await page.keyboard.insertText(FOLLOW_UP);
    await panel.getByRole("button", { name: text("composer.send.message"), exact: true }).click();
    await waitFor(page, "the second answer", assistantReplies, (count) => count > before);
    await waitFor(page, "the second turn ends", readTask, (task) => task?.state === "idle");
    await panel.getByText(FOLLOW_UP, { exact: true }).waitFor({ timeout: UI_WAIT_MS });
  });

  await step("Revise on the card sends the feedback, and the task comes back for review", async () => {
    const before = await assistantReplies();
    await card()
      .getByRole("button", { name: text("conversation.tasks.review.revise"), exact: true })
      .click();
    await card().getByRole("textbox").fill(FEEDBACK);
    await screenshot("3-revise");
    await card()
      .getByRole("button", { name: text("conversation.tasks.review.send"), exact: true })
      .click();
    await waitFor(page, "the revised answer", assistantReplies, (count) => count > before);
    await waitFor(page, "the revised turn ends", readTask, (task) => task?.state === "idle");
    await panel.getByText(FEEDBACK, { exact: true }).waitFor({ timeout: UI_WAIT_MS });
    await row(section("needsYou")).waitFor({ timeout: UI_WAIT_MS });
  });

  await step("Pass moves the task to Done, and Reopen moves it back", async () => {
    await card()
      .getByRole("button", { name: text("conversation.tasks.review.pass"), exact: true })
      .click();
    await row(section("done")).waitFor({ timeout: UI_WAIT_MS });
    assert.equal((await readTask())?.state, "closed");
    await screenshot("4-done");
    await panel.getByRole("button", { name: text("conversation.tasks.review.reopen"), exact: true }).click();
    await row(section("needsYou")).waitFor({ timeout: UI_WAIT_MS });
    await panel.getByRole("button", { name: text("conversation.tasks.review.pass"), exact: true }).waitFor({
      timeout: UI_WAIT_MS,
    });
  });

  await step("Escape closes the panel, and the card shows the result, the steps and the stage", async () => {
    await panel.getByRole("heading").first().click();
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached", timeout: UI_WAIT_MS });
    await row(section("needsYou")).click();
    await detail
      .getByRole("region", { name: text("conversation.tasks.detail.result"), exact: true })
      .getByText(/ready/i)
      .first()
      .waitFor({ timeout: UI_WAIT_MS });
    await detail
      .getByRole("region", { name: text("conversation.tasks.detail.steps"), exact: true })
      .getByText(agent.name)
      .first()
      .waitFor({ timeout: UI_WAIT_MS });
    assert.equal(await detail.locator("[aria-current=step]").innerText(), SECTIONS.needsYou);
    await screenshot("5-detail");
    await openConversation();
    await panel.waitFor({ timeout: UI_WAIT_MS });
  });

  await step("Open in chat opens the task as a thread tab", async () => {
    await panel.getByRole("button", { name: text("conversation.tasks.panel.openInChat"), exact: true }).click();
    await tasksPage.waitFor({ state: "detached", timeout: UI_WAIT_MS });
    const title = (await readTask())?.title ?? "";
    await page
      .getByRole("tablist", { name: text("conversation.threads.open") })
      .getByRole("tab", { name: new RegExp(`^${literal(title)}`), selected: true })
      .waitFor({ timeout: UI_WAIT_MS });
    await screenshot("6-open-in-chat");
  });

  assert.deepEqual(report.pageErrors, [], "The renderer threw.");
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? error.message : String(error);
  await screenshot("failure").catch(() => undefined);
} finally {
  const id = taskId ?? (await readTask().catch(() => undefined))?.id;
  if (id) {
    await page
      .evaluate((input) => window.openbot.agent.stopTask(input), { agentId, taskId: id })
      .catch(() => undefined);
    await waitFor(page, "the cleanup stop", readTask, (current) => current?.state !== "running").catch(() => undefined);
    await page
      .evaluate((input) => window.openbot.agent.deleteTask(input), { agentId, taskId: id })
      .catch(() => undefined);
  }
  writeReport(NAME, report);
  await session.close();
}

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
if (!report.passed) process.exitCode = 1;
