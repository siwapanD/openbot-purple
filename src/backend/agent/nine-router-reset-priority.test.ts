import { Effect } from "effect";
import { afterEach, expect, it, vi } from "vitest";
import { NineRouterUsage } from "./nine-router-usage";

afterEach(() => vi.unstubAllGlobals());

it("ranks known expiry before unknown expiry and breaks expiry ties by the longer quota wait", async () => {
  const now = Date.now();
  const future = (hours: number) => new Date(now + hours * 3_600_000).toISOString();
  const ids = ["unknown", "short-wait", "long-wait", "earliest"];
  const http = vi.fn(async (url: URL, init: RequestInit) => {
    expect(init.method).toBe("GET");
    if (url.pathname === "/api/providers/client") {
      return Response.json({
        connections: ids.map((id) => ({ id, provider: "codex" })),
        pagination: { totalPages: 1 },
      });
    }
    const id = url.pathname.split("/")[3];
    if (url.pathname.endsWith("/codex-reset-credits")) {
      return Response.json({
        availableCount: 1,
        credits: [{ status: "available", expiresAt: id === "unknown" ? null : future(id === "earliest" ? 2 : 4) }],
      });
    }
    return Response.json({
      quotas: {
        weekly: { used: 100, total: 100, resetAt: future(id === "unknown" ? 24 : id === "long-wait" ? 12 : 1) },
      },
    });
  });
  vi.stubGlobal("fetch", http);
  const source = new NineRouterUsage("http://127.0.0.1:20128", undefined);
  const accounts = await Effect.runPromise(source.resetOptions());
  expect(accounts.map(({ id }) => id)).toEqual(["earliest", "long-wait", "short-wait", "unknown"]);
  expect(http.mock.calls.length).toBeGreaterThan(0);
});
