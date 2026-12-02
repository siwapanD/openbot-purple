import type { AccountUsage, AccountUsageLimit, AccountUsageWindow } from "@openbot/contracts/ipc";
import {
  accountUsageProviderRows,
  accountUsageRowKey,
  formatUsageResetIn,
} from "@openbot/ui/features/account/account-usage-view";
import { describe, expect, it } from "vitest";

const window = (usedPercent: number, resetsAt: number | null): AccountUsageWindow => ({
  usedPercent,
  windowDurationMins: 10_080,
  resetsAt,
});

describe("9Router quota in the provider view", () => {
  it("keeps router accounts separate even with the same label and local provider available", () => {
    const limits: (AccountUsageLimit & { routerAccount: { connectionId: string; label: string } })[] = [
      {
        id: "codex",
        routerAccount: { connectionId: "one", label: "Team" },
        primary: window(90, null),
        secondary: null,
      },
      {
        id: "codex",
        routerAccount: { connectionId: "two", label: "Team" },
        primary: window(25, null),
        secondary: null,
      },
    ];
    const usage: AccountUsage = { limits };
    const rows = accountUsageProviderRows(usage, [{ id: "codex", state: "available" }]);
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.remainingPercent)).toEqual([10, 75]);
    expect(rows.every((row) => row.name.includes("Team"))).toBe(true);
    expect(rows.every((row) => row.accountId === null)).toBe(true);
    expect(new Set(rows.map(accountUsageRowKey)).size).toBe(2);
  });

  it("keeps each account window and reset time under the provider", () => {
    const rows = accountUsageProviderRows({
      limits: [
        {
          id: "codex",
          primary: window(90, 2_000_000_000),
          secondary: null,
          groups: [
            { name: "9Router #1 · weekly", models: [], primary: window(90, 2_000_000_000), secondary: null },
            { name: "9Router #2 · weekly", models: [], primary: window(25, 2_000_003_600), secondary: null },
          ],
        },
      ],
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.remainingPercent).toBe(10);
    expect(
      rows[0]?.windows.map(({ label, remainingPercent, resetsAt }) => ({ label, remainingPercent, resetsAt })),
    ).toEqual([
      { label: "9Router #1 · weekly", remainingPercent: 10, resetsAt: 2_000_000_000 },
      { label: "9Router #2 · weekly", remainingPercent: 75, resetsAt: 2_000_003_600 },
    ]);
    expect(rows[0]?.windows.every((entry) => entry.resetsAtLabel !== null)).toBe(true);
  });

  it("does not turn an unavailable reading into an empty quota", () => {
    const [row] = accountUsageProviderRows({
      limits: [{ id: "codex", primary: null, secondary: null, readFailed: true }],
    });
    expect(row?.remainingPercent).toBeNull();
    expect(row?.windows).toEqual([]);
    expect(row?.readFailed).toBe(true);
    expect(accountUsageProviderRows(null)).toEqual([]);
  });

  it("keeps ordinary provider windows unchanged", () => {
    const [row] = accountUsageProviderRows({
      limits: [{ id: "claude", primary: window(40, null), secondary: null }],
    });
    expect(row?.remainingPercent).toBe(60);
    expect(row?.windows).toHaveLength(1);
    expect(row?.windows[0]?.resetsAtLabel).toBeNull();
  });

  it("does not show a countdown for an unknown or elapsed reset", () => {
    expect(formatUsageResetIn(null, 1_000)).toBeNull();
    expect(formatUsageResetIn(1, 1_000)).toBeNull();
    expect(formatUsageResetIn(1, 2_000)).toBeNull();
  });
});
