import { expect, test } from "bun:test";
import type { PlanLimitRow } from "@openbot/team-client/plan-limits";
import { orderedResetCards } from "../apps/mobile/src/features/servers/model/reset-card-order";

function row(label: string, dates: (number | null)[]): PlanLimitRow {
  return {
    provider: "codex",
    accountId: null,
    remainingPercent: 0,
    tone: "critical",
    windows: [],
    listedWindows: [],
    routerAccount: {
      connectionId: label,
      label,
      resetCards: {
        available: dates.length,
        cards: dates.map((expiresAt) => ({ grantedAt: null, expiresAt })),
        recommended: false,
        blockedUntil: null,
      },
    },
  };
}

test("mobile overview orders all accounts by expiry without changing provider data", () => {
  const rows = [row("B", [null, 30]), row("A", [10, 20])];
  expect(orderedResetCards(rows).map(({ card }) => card.expiresAt)).toEqual([10, 20, 30, null]);
  expect(rows[0]?.routerAccount?.resetCards?.cards[0]?.expiresAt).toBeNull();
});

test("equal expiry sorts accounts by label and repeated cards keep unique keys", () => {
  const cards = orderedResetCards([row("B", [10]), row("A", [10, 10])]);
  expect(cards.map(({ row }) => row.routerAccount?.label)).toEqual(["A", "A", "B"]);
  expect(new Set(cards.map(({ key }) => key)).size).toBe(3);
  expect(orderedResetCards([])).toEqual([]);
});
