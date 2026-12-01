import { fileURLToPath } from "node:url";
import { isAccountUsage } from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { afterEach, expect, it, vi } from "vitest";
import { NineRouterUsage } from "./nine-router-usage";

afterEach(() => vi.unstubAllGlobals());

it("does not retry a redemption if 9Router loses the reply", async () => {
  let posts = 0;
  const http = vi.fn(async (url: URL, init: RequestInit) => {
    if (init.method === "POST") {
      posts += 1;
      throw new Error("Lost reply after submitting");
    }
    if (url.pathname === "/api/providers/client")
      return Response.json({ connections: [{ id: "one", provider: "codex" }], pagination: { totalPages: 1 } });
    if (url.pathname.endsWith("/codex-reset-credits")) return Response.json({ availableCount: 1 });
    return Response.json({
      quotas: { weekly: { used: 100, total: 100, resetAt: new Date(Date.now() + 60_000).toISOString() } },
    });
  });
  vi.stubGlobal("fetch", http);
  const source = new NineRouterUsage("http://127.0.0.1:20128", undefined);
  const results = await Promise.all([Effect.runPromise(source.redeem("one")), Effect.runPromise(source.redeem("one"))]);
  expect(results).toEqual(["checkBeforeRetry", "checkBeforeRetry"]);
  expect(posts).toBe(1);
});

it("recommends the soonest expiring credit on a blocked Codex account and sends one redemption request", async () => {
  const now = Date.now();
  const future = (hours: number) => new Date(now + hours * 3_600_000).toISOString();
  const http = vi.fn(async (url: URL, init: RequestInit) => {
    if (url.pathname === "/api/providers/client") {
      return Response.json({
        connections: ["short", "long", "empty", "ready", "tie"].map((id) => ({ id, provider: "codex" })),
        pagination: { totalPages: 1 },
      });
    }
    const [, , , id, action] = url.pathname.split("/");
    if (action) {
      if (init.method === "POST") return Response.json({ reset: true });
      return Response.json({
        availableCount: id === "empty" ? 0 : 1,
        credits: [{ status: "available", expiresAt: future(id === "short" ? 12 : id === "long" ? 24 : 48) }],
      });
    }
    return Response.json({
      quotas: {
        weekly: {
          used: id === "ready" ? 80 : 100,
          total: 100,
          resetAt: future(id === "short" ? 1 : 12),
        },
      },
    });
  });
  vi.stubGlobal("fetch", http);
  const source = new NineRouterUsage("http://127.0.0.1:20128", undefined);
  const accounts = await Effect.runPromise(source.resetOptions());
  expect(
    accounts.filter(({ blockedUntil, available }) => blockedUntil > 0 && (available ?? 0) > 0).map(({ id }) => id),
  ).toEqual(["short", "long", "tie"]);
  expect(accounts.find(({ id }) => id === "ready")).toMatchObject({
    blockedUntil: 0,
    available: 1,
    cards: [{ expiresAt: Math.floor(Date.parse(future(48)) / 1000), remainingSeconds: expect.any(Number) }],
  });
  expect(http.mock.calls.every(([, init]) => init.method === "GET")).toBe(true);
  expect(await Effect.runPromise(source.redeem("ready"))).toBe("noLongerEligible");
  expect(await Effect.runPromise(source.redeem("long"))).toBe("reset");
  expect(await Effect.runPromise(source.redeem("long"))).toBe("checkBeforeRetry");
  expect(http.mock.calls.filter(([, init]) => init.method === "POST").map(([url]) => url.pathname)).toEqual([
    "/api/usage/long/codex-reset-credits",
  ]);
});

it("reads active 9Router accounts and publishes quota without invoking a model", async () => {
  const http = vi.fn(async (url: URL) => {
    if (url.pathname === "/api/providers/client") {
      const connections =
        url.searchParams.get("page") === "1"
          ? [
              { id: "one", provider: "codex" },
              { id: "ignored", provider: "unknown" },
            ]
          : [
              { id: "two", provider: "grok-cli" },
              { id: "off", provider: "claude", isActive: false },
              { id: "gone", provider: "claude" },
            ];
      return Response.json({ connections, pagination: { totalPages: 2 } });
    }
    if (url.pathname === "/api/usage/gone") return Response.json({}, { status: 404 });
    if (url.pathname === "/api/usage/one")
      return Response.json({
        quotas: {
          session: { used: 50, total: 80, resetAt: "2026-12-02T12:00:00Z" },
          weekly: { remainingPercentage: 20 },
          unavailable: { remaining: 12 },
          unlimited: { remainingPercentage: 100, unlimited: true },
        },
      });
    if (url.pathname === "/api/usage/two") return Response.json({ quotas: { daily: { used: 1, total: 4 } } });
    throw new Error("Unexpected request");
  });
  vi.stubGlobal("fetch", http);
  const source = new NineRouterUsage("http://127.0.0.1:20128", undefined);
  const [usage, second] = await Promise.all([Effect.runPromise(source.read()), Effect.runPromise(source.read())]);
  expect(second).toEqual(usage);
  expect(isAccountUsage(usage)).toBe(true);
  expect(usage.limits.map(({ id, primary }) => [id, primary?.usedPercent])).toEqual([
    ["codex", 80],
    ["grok", 25],
  ]);
  expect(usage.limits[0]?.groups?.map(({ name, primary }) => [name, primary?.resetsAt])).toEqual([
    ["9Router · session", Date.parse("2026-12-02T12:00:00Z") / 1000],
    ["9Router · weekly", null],
  ]);
  expect(http.mock.calls.map(([url]) => url.pathname)).toEqual([
    "/api/providers/client",
    "/api/providers/client",
    "/api/usage/one",
    "/api/usage/one/codex-reset-credits",
    "/api/usage/two",
    "/api/usage/gone",
  ]);
});

it("signs in through the dashboard only after an unauthorized response", async () => {
  const http = vi.fn(async (url: URL, init: RequestInit) => {
    if (url.pathname === "/api/auth/login") {
      expect(init.method).toBe("POST");
      expect(init.redirect).toBe("error");
      expect(typeof init.body).toBe("string");
      return Response.json({ success: true }, { headers: { "Set-Cookie": "auth_token=mock-session; HttpOnly" } });
    }
    const cookie = new Headers(init.headers).get("Cookie");
    if (!cookie) return Response.json({}, { status: 401 });
    expect(cookie).toBe("auth_token=mock-session");
    return Response.json({ connections: [], pagination: { totalPages: 1 } });
  });
  vi.stubGlobal("fetch", http);
  const fixture = fileURLToPath(import.meta.url);
  const source = new NineRouterUsage("http://127.0.0.1:20128", fixture);
  await expect(Effect.runPromise(source.read())).resolves.toEqual({ limits: [] });
  expect(http).toHaveBeenCalledTimes(3);
});

it("keeps the windows of multiple accounts separate in the existing provider row", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: URL) => {
      if (url.pathname === "/api/providers/client")
        return Response.json({
          connections: [
            { id: "one", provider: "codex", displayName: "Team One" },
            { id: "two", provider: "codex", name: "person@example.com" },
          ],
          pagination: { totalPages: 1 },
        });
      if (url.pathname.endsWith("/codex-reset-credits")) {
        return Response.json({
          availableCount: 2,
          credits: [
            { status: "available", expiresAt: "2090-12-02T00:00:00Z" },
            { status: "available", expiresAt: "2090-12-01T00:00:00Z" },
          ],
        });
      }
      return Response.json({ quotas: { weekly: { remainingPercentage: url.pathname.endsWith("/one") ? 80 : 30 } } });
    }),
  );
  const source = new NineRouterUsage("http://127.0.0.1:20128", undefined);
  const usage = await Effect.runPromise(source.read());
  const local = await Effect.runPromise(source.read(true));
  expect(isAccountUsage(usage)).toBe(true);
  expect(usage.limits[0]?.groups?.map(({ name, primary }) => [name, primary?.usedPercent])).toEqual([
    ["9Router #1 · weekly", 20],
    ["9Router #2 · weekly", 70],
  ]);
  expect(isAccountUsage(local)).toBe(true);
  expect(
    local.limits.map(({ routerAccount, secondary }) => [
      routerAccount?.connectionId,
      routerAccount?.label,
      secondary?.usedPercent,
    ]),
  ).toEqual([
    ["one", "Team One (9Router #1)", 20],
    ["two", "9Router #2", 70],
  ]);
  expect(local.limits[0]?.routerAccount?.resetCards?.cards.map(({ expiresAt }) => expiresAt)).toEqual([
    Date.parse("2090-12-01T00:00:00Z") / 1000,
    Date.parse("2090-12-02T00:00:00Z") / 1000,
  ]);
  expect(usage.limits[0]?.routerAccount).toBeUndefined();
  expect(usage.limits[0]?.primary?.usedPercent).toBe(70);
});

it("does not send more login attempts when the dashboard rejects the password", async () => {
  const http = vi.fn(async () => Response.json({}, { status: 401 }));
  vi.stubGlobal("fetch", http);
  const source = new NineRouterUsage("http://127.0.0.1:20128", fileURLToPath(import.meta.url));
  await Promise.allSettled([Effect.runPromise(source.read()), Effect.runPromise(source.resetOptions())]);
  expect(http).toHaveBeenCalledTimes(3);
});

it("surfaces authorization failures and rejects insecure non-local origins", async () => {
  const http = vi.fn(async () => Response.json({}, { status: 401 }));
  vi.stubGlobal("fetch", http);
  const source = new NineRouterUsage("http://127.0.0.1:20128", undefined);
  await expect(Effect.runPromise(source.read())).rejects.toMatchObject({ _tag: "NineRouterUsageFailed" });
  await expect(Effect.runPromise(source.read())).rejects.toMatchObject({ _tag: "NineRouterUsageFailed" });
  await expect(Effect.runPromise(new NineRouterUsage("http://example.org", undefined).read())).rejects.toMatchObject({
    _tag: "NineRouterUsageFailed",
  });
  expect(http).toHaveBeenCalledTimes(1);
});
