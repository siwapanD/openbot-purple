import { expect, test } from "bun:test";
import type { AccountUsageProviderRow } from "../packages/ui/src/features/account/account-usage-view";
import { orderedResetCards } from "../packages/ui/src/features/account/reset-card-order";

const row = (name: string): AccountUsageProviderRow => ({
  provider: "codex",
  accountId: null,
  name,
  remainingPercent: null,
  tone: "neutral",
  windows: [],
  ringWindows: [],
  reportsUsage: false,
  sharedQuotaWith: null,
  readFailed: false,
});

const rowWithCards = (name: string, expiryTimes: (number | null)[]): AccountUsageProviderRow => ({
  ...row(name),
  routerAccount: {
    connectionId: name,
    label: name,
    resetCards: {
      available: expiryTimes.length,
      cards: expiryTimes.map((expiresAt) => ({ grantedAt: null, expiresAt })),
      recommended: false,
      blockedUntil: null,
    },
  },
});

test("orders cards across accounts by expiry with unknown dates last without mutating source", () => {
  const rows = [rowWithCards("B", [null, 30]), rowWithCards("A", [10, 20])];
  expect(orderedResetCards(rows).map(({ card }) => card.expiresAt)).toEqual([10, 20, 30, null]);
  expect(rows[0]?.routerAccount?.resetCards?.cards[0]?.expiresAt).toBeNull();
});

test("handles missing card data", () => {
  expect(orderedResetCards([row("Unknown")])).toEqual([]);
});
