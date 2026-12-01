import type { AccountUsage } from "@openbot/contracts/ipc";
import { planLimitRows, withUsageEvent } from "@openbot/team-client/plan-limits";
import { expect, it } from "vitest";

const usage: AccountUsage = {
  limits: ["one", "two"].map((connectionId) => ({
    id: "codex",
    primary: { usedPercent: 25, resetsAt: 2_000_000_000, windowDurationMins: 300 },
    secondary: null,
    routerAccount: {
      connectionId,
      label: "Same label",
      resetCards: {
        available: 1,
        cards: [{ grantedAt: null, expiresAt: null }],
        recommended: false,
        blockedUntil: null,
      },
    },
  })),
};

it("keeps separate router accounts in mobile rows and usage events", () => {
  expect(planLimitRows(usage).map((row) => row.routerAccount?.connectionId)).toEqual(["one", "two"]);
  expect(withUsageEvent(usage, usage).limits).toHaveLength(2);
});

it("keeps reset cards visible when quota cannot be read", () => {
  const reading: AccountUsage = {
    limits: usage.limits.map((limit) => ({ ...limit, primary: null, readFailed: true })),
  };
  const rows = planLimitRows(reading);
  expect(rows).toHaveLength(2);
  expect(rows[0]?.windows).toHaveLength(0);
  expect(rows[0]?.routerAccount?.resetCards?.available).toBe(1);
});
