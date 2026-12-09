import type { PlanLimitRow } from "@openbot/team-client/plan-limits";

export function orderedResetCards(rows: readonly PlanLimitRow[]) {
  return rows
    .flatMap((row) =>
      (row.routerAccount?.resetCards?.cards ?? []).map((card, index) => ({
        row,
        card,
        key: `${row.provider}-${row.routerAccount?.connectionId}-${index}`,
      })),
    )
    .sort(
      (a, b) =>
        (a.card.expiresAt ?? Infinity) - (b.card.expiresAt ?? Infinity) ||
        (a.row.routerAccount?.label ?? "").localeCompare(b.row.routerAccount?.label ?? ""),
    );
}
