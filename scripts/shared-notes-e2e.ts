import assert from "node:assert/strict";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { resolveLocale, translateFor } from "@openbot/i18n";
import { argument, connectChannelE2e, waitFor, writeReport } from "./channel-e2e-support";

const NAME = "shared-notes-e2e";
const OUT = resolve(import.meta.dirname, `../.openbot-build/${NAME}`);
mkdirSync(OUT, { recursive: true });
const UI_WAIT_MS = 15_000;
const writerId = argument("writer");
const readerId = argument("reader");
assert.ok(
  writerId && readerId && writerId !== readerId,
  "Pass --writer=<agent id> and --reader=<agent id> of two agents whose providers are signed in.",
);
const tag = `e2e${crypto.randomUUID().slice(0, 8)}`;
const word = `mango${crypto.randomUUID().slice(0, 4)}`;
const TOPIC = `Launch ${tag}`;
const PLAN = `Plan ${tag}`;
const notesFolder = join(homedir(), "Friday", "Shared", "Notes");

interface Report {
  tag: string;
  steps: string[];
  screenshots: string[];
  pageErrors: string[];
  answer: string;
  passed: boolean;
  error: string;
}

const report: Report = {
  tag,
  steps: [],
  screenshots: [],
  pageErrors: [],
  answer: "",
  passed: false,
  error: "",
};
const session = await connectChannelE2e(NAME);
const { page } = session;
const language = await page.evaluate(() => document.documentElement.lang);
const text = translateFor(resolveLocale("system", language));
page.on("pageerror", (error) => report.pageErrors.push(error.stack ?? error.message));
const started: { agentId: string; taskId: string }[] = [];

async function ask(agentId: string, request: string): Promise<string> {
  const task = await page.evaluate(
    (input) => window.openbot.agent.startTask({ ...input, clientMessageId: crypto.randomUUID() }),
    { agentId, text: request },
  );
  const target = { agentId, taskId: task.id };
  started.push(target);
  await waitFor(
    page,
    `the turn of ${agentId} ends`,
    async () => {
      const { tasks } = await page.evaluate((id) => window.openbot.agent.listTasks(id), agentId);
      return tasks.find((candidate) => candidate.id === task.id);
    },
    (current) => current?.state === "idle" && current.outcome !== null,
  );
  const conversation = await page.evaluate((input) => window.openbot.agent.readTask(input), target);
  return conversation.messages
    .filter((message) => message.author === "assistant")
    .map((message) => message.text)
    .join("\n");
}

async function screenshot(name: string): Promise<void> {
  const path = resolve(OUT, `${name}.png`);
  await page.screenshot({ path });
  report.screenshots.push(path);
}

try {
  await ask(
    writerId,
    `Keep this for the other agents: the code word of ${TOPIC} is ${word}. Write one shared note with the name "${TOPIC}", and link it to a second shared note with the name "${PLAN}" that says "Launch on Friday".`,
  );
  const { notes } = await page.evaluate(() => window.openbot.agent.listSharedNotes());
  const written = notes.find((note) => note.path.endsWith(`${TOPIC}.md`));
  assert.ok(written, "The first agent wrote no shared note.");
  assert.ok(
    written.links.some((link) => link.includes(PLAN)),
    "The note has no link to the second note.",
  );
  report.steps.push("the first agent writes two linked shared notes");

  report.answer = await ask(
    readerId,
    `What is the code word of ${TOPIC}? Another agent knows it. Reply with the word.`,
  );
  assert.ok(report.answer.includes(word), "The second agent did not find the word.");
  report.steps.push("the second agent finds the answer in the shared notes");

  await page.bringToFront();
  await page
    .getByRole("button", { name: new RegExp(`^${text("app.rail.tasks")}`) })
    .first()
    .click();
  await page.locator(".tasks-page").waitFor({ timeout: UI_WAIT_MS });
  await screenshot("1-board");
  await page.getByRole("tab", { name: text("conversation.notes.title"), exact: true }).click();
  await page
    .locator(".shared-notes-list")
    .getByRole("button", { name: new RegExp(TOPIC) })
    .click();
  const reader = page.locator(".shared-notes-reader");
  await reader.getByText(word).first().waitFor({ timeout: UI_WAIT_MS });
  await screenshot("2-note");
  await reader
    .locator(".message-markdown")
    .getByRole("button", { name: new RegExp(PLAN) })
    .first()
    .click();
  await reader.getByRole("heading", { name: PLAN, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  await reader
    .locator(".shared-notes-backlinks")
    .getByRole("button", { name: new RegExp(TOPIC) })
    .waitFor({
      timeout: UI_WAIT_MS,
    });
  await screenshot("3-linked-note");
  report.steps.push("the Notes tab opens the note, its link and its backlink");
  assert.deepEqual(report.pageErrors, []);
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  await screenshot("failure").catch(() => undefined);
} finally {
  for (const target of started)
    await page.evaluate((input) => window.openbot.agent.deleteTask(input), target).catch(() => undefined);
  for (const name of readdirSync(notesFolder)) if (name.includes(tag)) rmSync(join(notesFolder, name));
}
writeReport(NAME, report);
await session.close();
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
if (!report.passed) process.exitCode = 1;
