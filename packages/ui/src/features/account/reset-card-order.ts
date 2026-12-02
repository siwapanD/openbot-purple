import type { AccountUsageProviderRow } from "./account-usage-view";

/** Expiry order is informational; 9Router still chooses the actual card. */
export function orderedResetCards(rows: readonly AccountUsageProviderRow[]) {
  return rows
    .flatMap((row) => (row.routerAccount?.resetCards?.cards ?? []).map((card) => ({ row, card })))
    .sort(
      (a, b) => (a.card.expiresAt ?? Infinity) - (b.card.expiresAt ?? Infinity) || a.row.name.localeCompare(b.row.name),
    );
}
