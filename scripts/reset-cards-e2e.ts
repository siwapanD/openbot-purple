import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { NineRouterUsage } from "../src/backend/agent/nine-router-usage";
import { ResetCardScheduleService } from "../src/main/reset-card-schedules";

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
let exhausted = false;
const consumed: string[] = [];
let codexExpiries = [inDays(3)];

const server = Bun.serve({
  port: 0,
  fetch: async (request) => {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/auth/login")
      return Response.json({ success: true }, { headers: { "Set-Cookie": "auth_token=e2e; Path=/" } });
    if (request.headers.get("cookie") !== "auth_token=e2e") return Response.json({}, { status: 401 });
    if (pathname === "/api/providers/client")
      return Response.json({
        connections: [
          { id: "claude1", provider: "claude", isActive: true, name: "claude-a" },
          { id: "codex1", provider: "codex", isActive: true, name: "codex-a" },
        ],
        pagination: { totalPages: 1 },
      });
    const quotas = { "session (5h)": { used: exhausted ? 100 : 40, total: 100, resetAt: inDays(1) } };
    if (pathname === "/api/usage/claude1")
      return Response.json({
        quotas,
        resetCredits: {
          availableCount: 1,
          nextGrantId: "grant_1",
          grants: [{ id: "grant_1", resetsLeft: 1, endsAt: inDays(2), paused: false }],
        },
      });
    if (pathname === "/api/usage/codex1") return Response.json({ quotas });
    if (pathname === "/api/usage/codex1/codex-reset-credits") {
      if (request.method === "POST") {
        consumed.push("codex1");
        if (codexExpiries.length > 1) codexExpiries = codexExpiries.slice(1);
        return Response.json({ reset: true });
      }
      return Response.json({
        availableCount: codexExpiries.length,
        credits: codexExpiries.map((expiresAt) => ({ status: "available", expiresAt })),
      });
    }
    if (pathname === "/api/usage/claude1/claude-reset" && request.method === "POST") {
      consumed.push(`claude1:${await request.text()}`);
      return Response.json({ ok: true });
    }
    return Response.json({}, { status: 404 });
  },
});

const folder = await mkdtemp(join(tmpdir(), "reset-cards-"));
const path = join(folder, "reset-card-schedules.json");
const usage = new NineRouterUsage(`http://127.0.0.1:${server.port}`, () => "e2e");
let clock = Date.now();
const create = () => new ResetCardScheduleService({ path, redeemer: () => usage, now: () => clock });
const seconds = () => Math.floor(clock / 1000);
const checks: Record<string, boolean> = {};

try {
  const first = create();
  await Effect.runPromise(first.load());
  await first.schedule({ connectionId: "claude1", mode: "at", at: seconds() + 3600 });
  await first.schedule({ connectionId: "codex1", mode: "exhausted", at: null });
  await first.run();
  checks.nothingBeforeItsTime = consumed.length === 0 && first.get().schedules.length === 2;
  first.dispose();

  const second = create();
  await Effect.runPromise(second.load());
  checks.schedulesSurviveRestart = second.get().schedules.length === 2;
  clock += 3_601_000;
  await second.run();
  checks.timedClaudeResetSendsTheGrant = consumed.join() === 'claude1:{"grantId":"grant_1"}';
  exhausted = true;
  clock += 5 * 60_000;
  await second.run();
  checks.exhaustedCodexReset = consumed.at(-1) === "codex1" && consumed.length === 2;
  clock += 5 * 60_000;
  await second.run();
  checks.noSecondReset = consumed.length === 2 && second.get().schedules.length === 0;

  clock += 60_000;
  await second.schedule({ connectionId: "claude1", mode: "at", at: seconds() - 3600 });
  await second.run();
  checks.lateScheduleIsMissed =
    consumed.length === 2 && second.get().results.some((result) => result.outcome === "missed");

  await second.schedule({ connectionId: "codex1", mode: "at", at: seconds() + 60 });
  await second.cancel("codex1");
  clock += 120_000;
  await second.run();
  checks.cancelledScheduleDoesNothing = consumed.length === 2;
  second.dispose();

  exhausted = false;
  clock = Date.now();
  const inMinutes = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();
  const connect = () => new NineRouterUsage(`http://127.0.0.1:${server.port}`, () => "e2e");
  let router = connect();
  let notices = 0;
  const autoUse = () => {
    router = connect();
    return new ResetCardScheduleService({
      path,
      redeemer: () => router,
      now: () => clock,
      onAutoUsed: () => {
        notices += 1;
      },
    });
  };

  codexExpiries = [inMinutes(20)];
  const early = autoUse();
  await Effect.runPromise(early.load());
  await early.run();
  checks.cardWithMoreThanFifteenMinutesWaits = consumed.length === 2;
  checks.noNoticeBeforeTheExpiryWindow = notices === 0;
  early.dispose();

  codexExpiries = [inMinutes(10)];
  const due = autoUse();
  await Effect.runPromise(due.load());
  await due.run();
  checks.expiringCardIsUsedWithoutASchedule = consumed.length === 3 && consumed.at(-1) === "codex1";
  clock += 3 * 60_000;
  await due.run();
  checks.sameCardIsNotUsedAgain = consumed.length === 3;
  checks.oneNoticeForOneAutomaticUse = notices === 1;
  due.dispose();

  clock = Date.now();
  codexExpiries = [inMinutes(10)];
  codexExpiries.push(codexExpiries[0] ?? "");
  const pair = autoUse();
  await Effect.runPromise(pair.load());
  await pair.run();
  clock += 3 * 60_000;
  router = connect();
  await pair.run();
  checks.bothExpiringCardsAreUsed = consumed.length === 5;
  pair.dispose();

  clock = Date.now();
  codexExpiries = [inMinutes(10)];
  const planned = autoUse();
  await Effect.runPromise(planned.load());
  await planned.schedule({ connectionId: "codex1", mode: "at", at: Math.floor(clock / 1000) + 300 });
  await planned.run();
  checks.plannedTimeBeforeExpiryWins = consumed.length === 5;
  clock += 301_000;
  router = connect();
  await planned.run();
  checks.plannedTimeUsesOneCard = consumed.length === 6;
  checks.plannedUseSendsNoNotice = notices === 3;
  planned.dispose();
} finally {
  server.stop(true);
  await rm(folder, { recursive: true, force: true });
}

await mkdir(".openbot-build", { recursive: true });
await writeFile(".openbot-build/reset-cards-e2e.json", `${JSON.stringify({ checks, consumed }, null, 2)}\n`);
process.stdout.write(`${JSON.stringify(checks, null, 2)}\n`);
if (Object.keys(checks).length !== 16 || Object.values(checks).includes(false)) process.exit(1);
