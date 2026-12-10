import type { AccountUsageProviderRow } from "./account-usage-view";

/** Expiry order is informational; 9Router still chooses the actual card. */
export function orderedResetCards(rows: readonly AccountUsageProviderRow[], now = Date.now() / 1000) {
  return rows
    .flatMap((row) => resetEntries(row, now))
    .sort(
      (a, b) => (a.card.expiresAt ?? Infinity) - (b.card.expiresAt ?? Infinity) || a.row.name.localeCompare(b.row.name),
    );
}

interface ResetEntry {
  row: AccountUsageProviderRow;
  card: { grantedAt: number | null; expiresAt: number | null };
  kind: "card" | "window";
}

function resetEntries(row: AccountUsageProviderRow, now: number): ResetEntry[] {
  const resetCards = row.routerAccount?.resetCards;
  if (resetCards) return resetCards.cards.map((card) => ({ row, card, kind: "card" }));
  if (!row.routerAccount) return [];
  const next = Math.min(
    ...row.windows.flatMap(({ resetsAt }) => (resetsAt !== null && resetsAt > now ? [resetsAt] : [])),
  );
  return Number.isFinite(next) ? [{ row, card: { grantedAt: null, expiresAt: next }, kind: "window" }] : [];
}
