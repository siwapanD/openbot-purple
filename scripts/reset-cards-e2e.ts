import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { NineRouterUsage } from "../src/backend/agent/nine-router-usage";
import { ResetCardScheduleService } from "../src/main/reset-card-schedules";

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
let exhausted = false;
const consumed: string[] = [];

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
        return Response.json({ reset: true });
      }
      return Response.json({ availableCount: 1, credits: [{ status: "available", expiresAt: inDays(3) }] });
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
} finally {
  server.stop(true);
  await rm(folder, { recursive: true, force: true });
}

await mkdir(".openbot-build", { recursive: true });
await writeFile(".openbot-build/reset-cards-e2e.json", `${JSON.stringify({ checks, consumed }, null, 2)}\n`);
process.stdout.write(`${JSON.stringify(checks, null, 2)}\n`);
if (Object.keys(checks).length !== 7 || Object.values(checks).includes(false)) process.exit(1);
