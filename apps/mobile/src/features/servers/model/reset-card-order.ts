import type { PlanLimitRow } from "@openbot/team-client/plan-limits";

export function orderedResetCards(rows: readonly PlanLimitRow[], now = Date.now() / 1000) {
  return rows
    .flatMap((row) => resetEntries(row, now))
    .sort(
      (a, b) =>
        (a.card.expiresAt ?? Infinity) - (b.card.expiresAt ?? Infinity) ||
        (a.row.routerAccount?.label ?? "").localeCompare(b.row.routerAccount?.label ?? ""),
    );
}

interface ResetEntry {
  row: PlanLimitRow;
  card: { grantedAt: number | null; expiresAt: number | null };
  kind: "card" | "window";
  key: string;
}

function resetEntries(row: PlanLimitRow, now: number): ResetEntry[] {
  const key = `${row.provider}-${row.routerAccount?.connectionId}`;
  const resetCards = row.routerAccount?.resetCards;
  if (resetCards) return resetCards.cards.map((card, index) => ({ row, card, kind: "card", key: `${key}-${index}` }));
  if (!row.routerAccount) return [];
  const next = Math.min(
    ...row.windows.flatMap(({ resetsAt }) => (resetsAt !== null && resetsAt > now ? [resetsAt] : [])),
  );
  return Number.isFinite(next)
    ? [{ row, card: { grantedAt: null, expiresAt: next }, kind: "window", key: `${key}-window` }]
    : [];
}
