import assert from "node:assert/strict";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { isAgentProvider } from "@openbot/contracts/agent-providers";
import {
  type ChannelBoardTask,
  type ClientAgentSummary,
  type CreateAgentInput,
  canAdministerServer,
} from "@openbot/contracts/ipc";
import { SHARED_NOTES_WRITE_CAPABILITY } from "@openbot/contracts/team-protocol/shared-notes-write-v1";
import { resolveLocale, translateFor } from "@openbot/i18n";
import { type BrowserContext, chromium, type Page } from "playwright-core";
import { argument, ChannelClient, connectChannelE2e, SHORT_PROMPT, waitFor, writeReport } from "./channel-e2e-support";
import { literal, signInDevHost } from "./remote-perf-support";

const NAME = "tasks-notes-clients-e2e";
const OUT = resolve(import.meta.dirname, `../.openbot-build/${NAME}`);
mkdirSync(OUT, { recursive: true });
const UI_WAIT_MS = 30_000;
const english = translateFor("en");
const onlyClient = argument("client");
const WORK_WAIT_MS = 300_000;
const tag = `e2e${crypto.randomUUID().slice(0, 8)}`;
const provider = argument("provider");
const model = argument("model");
const authApi = argument("auth-api")?.replace(/\/$/, "");
const browserExecutable = argument("browser-executable");
assert.ok(
  isAgentProvider(provider) && model,
  "Pass --provider and --model of a provider that is signed in on the dev host.",
);
const engine = { provider, model };
assert.ok(authApi, "Pass --auth-api=<url> from the dev:test-client log.");
const notesFolder = join(homedir(), "Friday", "Shared", "Notes");

const report: {
  tag: string;
  steps: string[];
  screenshots: string[];
  pageErrors: string[];
  passed: boolean;
  error: string;
} = { tag, steps: [], screenshots: [], pageErrors: [], passed: false, error: "" };

const host = await connectChannelE2e(NAME);
const joined = await connectChannelE2e(NAME, "test-client");
const channels = new ChannelClient(host.page);
const agents: ClientAgentSummary[] = [];
let browser: BrowserContext | null = null;

const step = (label: string) => {
  report.steps.push(label);
  process.stdout.write(`ok ${label}\n`);
};

async function openWebClient(page: Page, api: string): Promise<void> {
  await page.goto(`${api}/app`);
  const rail = page.getByRole("button", { name: new RegExp(`^${literal(english("app.rail.tasks"))}`) }).first();
  const email = page.getByRole("textbox", { name: english("account.login.email"), exact: true });
  await rail.or(email).first().waitFor({ timeout: UI_WAIT_MS });
  if (await email.isVisible()) await signInDevHost(page, api, OUT);
  await rail.waitFor({ timeout: UI_WAIT_MS });
}

async function screenshot(page: Page, name: string): Promise<void> {
  const path = resolve(OUT, `${name}.png`);
  await page.screenshot({ path });
  report.screenshots.push(path);
}

async function boardTask(title: string): Promise<ChannelBoardTask | undefined> {
  const board = await host.page.evaluate(() => window.openbot.agent.listChannelBoard());
  return board.tasks.find((task) => task.title.includes(title));
}

async function createAgent(name: string): Promise<ClientAgentSummary> {
  const input: CreateAgentInput = {
    name,
    description: "An end-to-end test agent. Keep each answer short.",
    avatarSeed: name.toLowerCase().replaceAll(" ", "-"),
    avatarHue: null,
    initialMessage: SHORT_PROMPT,
    quietStart: true,
    ...engine,
  };
  const agent = await host.page.evaluate((value) => window.openbot.agent.createAgent(value), input);
  agents.push(agent);
  return agent;
}

async function readOnlyNotes(page: Page): Promise<void> {
  const text = translateFor(resolveLocale("system", await page.evaluate(() => document.documentElement.lang)));
  const notes = page.locator(".tasks-page");
  await notes.getByRole("tab", { name: text("conversation.notes.title"), exact: true }).click();
  await notes.locator(".shared-notes, .shared-notes-empty").waitFor({ timeout: UI_WAIT_MS });
  assert.equal(await notes.getByRole("button", { name: text("conversation.notes.new"), exact: true }).count(), 0);
  step("joined: a member who is not an admin only reads the notes");
}

async function useNotes(page: Page, client: string): Promise<void> {
  const text = translateFor(resolveLocale("system", await page.evaluate(() => document.documentElement.lang)));
  const first = `First ${client} ${tag}`;
  const second = `Second ${client} ${tag}`;
  const file = (title: string) => join(notesFolder, `${title}.md`);
  const notes = page.locator(".tasks-page");
  const editor = notes.locator(".shared-notes-editor");
  const save = editor.getByRole("button", { name: text("common.save"), exact: true });
  await notes.getByRole("tab", { name: text("conversation.notes.title"), exact: true }).click();

  const create = async (title: string, body: string) => {
    await notes
      .getByRole("button", { name: text("conversation.notes.new"), exact: true })
      .first()
      .click();
    await editor.getByRole("textbox", { name: text("conversation.notes.name"), exact: true }).fill(title);
    await editor.getByRole("textbox", { name: text("conversation.notes.body"), exact: true }).fill(body);
    await save.click();
    await notes.getByRole("heading", { name: title, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  };
  await create(first, `See [[${second}]].\n`);
  await create(second, "The river is long.\n");
  assert.equal(readFileSync(file(first), "utf8"), `See [[${second}]].\n`);
  step(`${client}: create two linked notes`);

  await notes.getByRole("button", { name: text("conversation.notes.new"), exact: true }).click();
  await editor.getByRole("textbox", { name: text("conversation.notes.name"), exact: true }).fill(second);
  await save.click();
  await editor.getByRole("alert").waitFor({ timeout: UI_WAIT_MS });
  assert.equal(await editor.getByRole("alert").innerText(), text("error.backend.sharedNoteExists"));
  await editor.getByRole("button", { name: text("common.cancel"), exact: true }).click();
  step(`${client}: a second note with the same name is refused`);

  await notes.getByRole("tab", { name: text("conversation.notes.graph"), exact: true }).click();
  const graph = notes.getByRole("region", { name: text("conversation.notes.graphLabel"), exact: true });
  await graph.getByRole("button", { name: first, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  await graph.getByRole("button", { name: text("conversation.notes.zoomIn"), exact: true }).click();
  await graph.getByRole("button", { name: text("conversation.notes.fit"), exact: true }).click();
  await screenshot(page, `${client}-graph`);
  await notes.getByRole("searchbox", { name: text("conversation.notes.search") }).fill(first);
  await graph.getByRole("button", { name: first, exact: true }).click();
  await notes.getByRole("heading", { name: first, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  step(`${client}: the graph opens a note`);

  await notes.locator(".message-markdown").getByRole("button", { name: second }).click();
  await notes.getByRole("heading", { name: second, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  await notes.getByRole("button", { name: text("common.edit"), exact: true }).click();
  const body = editor.getByRole("textbox", { name: text("conversation.notes.body"), exact: true });
  await body.fill("The river is short.\n");
  await screenshot(page, `${client}-editor`);
  await save.click();
  await notes.getByText("The river is short.").waitFor({ timeout: UI_WAIT_MS });
  assert.equal(readFileSync(file(second), "utf8"), "The river is short.\n");
  step(`${client}: change a note`);

  await notes.getByRole("button", { name: text("common.edit"), exact: true }).click();
  await body.fill("This text must not replace the other change.\n");
  appendFileSync(file(second), "An agent added this line.\n");
  await save.click();
  await editor.getByRole("alert").waitFor({ timeout: UI_WAIT_MS });
  assert.equal(await editor.getByRole("alert").innerText(), text("error.backend.sharedNoteChanged"));
  assert.ok(readFileSync(file(second), "utf8").includes("An agent added this line."));
  assert.equal(await body.inputValue(), "This text must not replace the other change.\n");
  await editor.getByRole("button", { name: text("common.cancel"), exact: true }).click();
  step(`${client}: a save does not replace a change that an agent made in the meantime`);
}

async function useSkills(page: Page, client: string): Promise<void> {
  const text = translateFor(resolveLocale("system", await page.evaluate(() => document.documentElement.lang)));
  const name = `Skill ${client} ${tag}`;
  const hub = page.locator(".tasks-page");
  const editor = hub.locator(".shared-notes-editor");
  await hub.getByRole("tab", { name: text("conversation.skillHub.title"), exact: true }).click();
  await hub
    .getByRole("button", { name: text("conversation.skillHub.new"), exact: true })
    .first()
    .click();
  const field = (key: "name" | "description" | "instructions") =>
    editor.getByRole("textbox", { name: text(`conversation.skillHub.${key}`), exact: true });
  await field("name").fill(name);
  await field("description").fill("Write one sentence about a river.");
  await field("instructions").fill(`Read [[First ${client} ${tag}]] first.\n`);
  await editor.getByRole("button", { name: text("common.save"), exact: true }).click();
  await hub.getByRole("heading", { name, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  const saved = async () =>
    (await host.page.evaluate(() => window.openbot.agent.listSkillHub())).skills.find((skill) => skill.name === name);
  const skill = await saved();
  assert.ok(skill);
  assert.equal(skill.automatic, true);
  step(`${client}: create a skill that links to a note`);

  await hub.getByRole("switch", { name: text("conversation.skillHub.automatic"), exact: true }).press("Space");
  await waitFor(host.page, "the skill is off", saved, (current) => current?.automatic === false, UI_WAIT_MS);
  await screenshot(page, `${client}-skill`);
  step(`${client}: turn off a skill for the agents`);

  await hub
    .locator(".message-markdown")
    .getByRole("button", { name: `First ${client} ${tag}` })
    .click();
  await hub.getByRole("heading", { name: `First ${client} ${tag}`, exact: true }).waitFor({ timeout: UI_WAIT_MS });
  step(`${client}: the link in a skill opens the note`);
}

async function useBoard(page: Page, client: string, channelName: string, channelId: string): Promise<void> {
  const text = translateFor(resolveLocale("system", await page.evaluate(() => document.documentElement.lang)));
  const board = page.locator(".tasks-page");
  const title = `${client}-${tag}`;
  const card = (section: "needsYou" | "done") =>
    board
      .getByRole("region", {
        name: new RegExp(
          `^${literal(section === "done" ? text("conversation.tasks.section.done") : text("conversation.tasks.section.needsYou"))}`,
        ),
      })
      .getByRole("article", { name: new RegExp(literal(title)) });
  await page
    .getByRole("button", { name: new RegExp(`^${literal(text("app.rail.tasks"))}`) })
    .first()
    .click();
  await board.waitFor({ timeout: UI_WAIT_MS });
  await board.getByRole("tab", { name: text("conversation.tasks.tab.board"), exact: true }).click();
  await page.evaluate(() => {
    for (const layer of document.querySelectorAll<HTMLElement>(".ui-toast-layer")) layer.style.display = "none";
  });
  const teamTab = board.locator(".tasks-team-tabs").getByRole("tab", { name: channelName, exact: true });
  const teamPicker = board.getByRole("button", {
    name: new RegExp(`^${literal(text("conversation.tasks.team.show"))}`),
  });
  await teamTab.or(teamPicker).first().waitFor({ timeout: UI_WAIT_MS });
  if (await teamTab.count()) await teamTab.click();
  else {
    await teamPicker.click();
    await page.getByRole("option", { name: channelName, exact: true }).click();
  }
  await board.locator(".tasks-page-composer").getByRole("textbox").first().click();
  await page.keyboard.insertText(`Reply with one short sentence about rivers. Do not use tools. (${title})`);
  await page.getByRole("button", { name: text("conversation.tasks.page.start"), exact: true }).click();
  const done = await waitFor(
    host.page,
    `the team ends ${title}`,
    () => boardTask(title),
    (task) => task !== undefined && task.state !== "queued" && task.state !== "working",
    WORK_WAIT_MS,
  );
  assert.equal(done?.state, "completed");
  assert.equal(done?.channelId, channelId);
  await card("needsYou").waitFor({ timeout: UI_WAIT_MS });
  await screenshot(page, `${client}-board`);
  await card("needsYou")
    .getByRole("button", { name: new RegExp(literal(title)) })
    .first()
    .click();
  const detail = page.getByRole("dialog", { name: new RegExp(literal(title)) });
  await detail
    .getByRole("region", { name: text("conversation.tasks.detail.result"), exact: true })
    .getByText(/river/i)
    .first()
    .waitFor({ timeout: UI_WAIT_MS });
  await screenshot(page, `${client}-detail`);
  await detail.getByRole("button", { name: text("common.close"), exact: true }).click();
  await detail.waitFor({ state: "detached", timeout: UI_WAIT_MS });
  step(`${client}: the card shows the result of the team`);
  await card("needsYou")
    .getByRole("button", { name: text("conversation.tasks.review.pass"), exact: true })
    .click();
  await card("done").waitFor({ timeout: UI_WAIT_MS });
  assert.equal((await boardTask(title))?.state, "passed");
  step(`${client}: start work for a team, see it wait for review, and pass it`);
}

try {
  const server = await joined.page.evaluate(async (capability) => {
    const servers = await window.openbot.servers.list();
    return servers.find((item) => item.compatibility?.capabilities.includes(capability));
  }, SHARED_NOTES_WRITE_CAPABILITY);
  assert.ok(server, `No joined server advertises ${SHARED_NOTES_WRITE_CAPABILITY}.`);
  const lead = await createAgent(`Lead ${tag}`);
  const helper = await createAgent(`Helper ${tag}`);
  const channel = await channels.create(`Team ${tag}`, [lead.id, helper.id], lead.id);

  browser = await chromium.launchPersistentContext(resolve(OUT, "web-profile"), {
    ...(browserExecutable ? { executablePath: browserExecutable } : { channel: "chrome" }),
    viewport: { width: 1280, height: 860 },
  });
  const web = await browser.newPage();
  for (const page of [host.page, joined.page, web])
    page.on("pageerror", (error) => report.pageErrors.push(error.stack ?? error.message));
  await openWebClient(web, authApi).catch(async (error: unknown) => {
    await screenshot(web, "web-failure").catch(() => undefined);
    throw error;
  });

  for (const [page, client] of [
    [joined.page, "joined"],
    [web, "web"],
  ] as const) {
    if (onlyClient && onlyClient !== client) continue;
    try {
      await useBoard(page, client, channel.name, channel.id);
      if (client === "joined" && !canAdministerServer(server.role)) await readOnlyNotes(page);
      else {
        await useNotes(page, client);
        await useSkills(page, client);
      }
    } catch (error) {
      await screenshot(page, `${client}-failure`).catch(() => undefined);
      throw error;
    }
  }
  assert.deepEqual(report.pageErrors, []);
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.exitCode = 1;
} finally {
  await channels.cleanup();
  for (const { id } of agents)
    await host.page.evaluate((agentId) => window.openbot.agent.deleteAgent(agentId), id).catch(() => undefined);
  if (existsSync(notesFolder))
    for (const name of readdirSync(notesFolder)) if (name.includes(tag)) rmSync(join(notesFolder, name));
  await browser?.close();
  process.stdout.write(`${writeReport(NAME, report)}\n${report.passed ? "passed" : report.error}\n`);
  await joined.close();
  await host.close();
}
