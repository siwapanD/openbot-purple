import { ProviderLogo } from "@openbot/brand";
import { agentProviderName } from "@openbot/contracts/agent-providers";
import type { ResetSchedule, ResetScheduleMode, ResetSchedules } from "@openbot/contracts/ipc";
import { Button, Input, Pin, PinOff } from "@openbot/ui";
import { createSignal, For, onCleanup, Show } from "solid-js";
import { useText } from "../../text";
import { type AccountUsageProviderRow, formatUsageReset, formatUsageResetIn } from "./account-usage-view";
import { orderedResetCards } from "./reset-card-order";

export interface ResetCardActions {
  state: ResetSchedules;
  busy: boolean;
  onSchedule: (schedule: ResetSchedule) => void;
  onCancel: (connectionId: string) => void;
  onResetNow: (connectionId: string) => void;
}

type ResetCardFilter = "all" | "claude" | "codex" | "scheduled";

const BEFORE_EXPIRY_SECONDS = 3_600;

const OUTCOME_KEYS = {
  reset: "account.usage.resetCards.outcomeReset",
  unavailable: "account.usage.resetCards.outcomeUnavailable",
  checkBeforeRetry: "account.usage.resetCards.outcomeCheck",
  missed: "account.usage.resetCards.outcomeMissed",
  failed: "account.usage.resetCards.outcomeFailed",
} as const;

const MODE_KEYS = {
  exhausted: "account.usage.resetCards.whenExhausted",
  beforeExpiry: "account.usage.resetCards.beforeExpiry",
  at: "account.usage.resetCards.atTime",
} as const;

function localInputValue(seconds: number): string {
  const date = new Date(seconds * 1_000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function ResetCardOverview(props: {
  rows: readonly AccountUsageProviderRow[];
  pinned?: boolean;
  onPinChange?: ((pinned: boolean) => void) | undefined;
  actions?: ResetCardActions | undefined;
}) {
  const text = useText();
  const { t } = text;
  const [now, setNow] = createSignal(Date.now());
  const timer = window.setInterval(() => setNow(Date.now()), 30_000);
  onCleanup(() => window.clearInterval(timer));
  const [filter, setFilter] = createSignal<ResetCardFilter>("all");
  const [open, setOpen] = createSignal<{ key: string; kind: "schedule" | "now" } | null>(null);
  const [mode, setMode] = createSignal<ResetScheduleMode>("exhausted");
  const [at, setAt] = createSignal("");

  const entries = () => orderedResetCards(props.rows, now() / 1_000);
  const cards = () => {
    const seen = new Set<string>();
    return entries()
      .filter((entry) => entry.kind === "card")
      .map((entry, index) => {
        const connectionId = entry.row.routerAccount?.connectionId ?? "";
        const first = !seen.has(connectionId);
        seen.add(connectionId);
        return { ...entry, connectionId, first, rank: index + 1, key: `${connectionId}-${index}` };
      });
  };
  const scheduleOf = (connectionId: string) =>
    props.actions?.state.schedules.find((item) => item.connectionId === connectionId);
  const resultOf = (connectionId: string) =>
    props.actions?.state.results.find((item) => item.connectionId === connectionId);
  const matches = (provider: string) => filter() === "all" || filter() === provider;
  const shown = () =>
    cards().filter((entry) =>
      filter() === "scheduled" ? !!scheduleOf(entry.connectionId) : matches(entry.row.provider),
    );
  const quotaOnly = () => entries().filter((entry) => entry.kind === "window" && matches(entry.row.provider));
  const soon = (expiresAt: number | null) =>
    expiresAt !== null && expiresAt * 1_000 > now() && expiresAt * 1_000 - now() <= 86_400_000;
  const urgent = () =>
    cards().find((entry) => (entry.row.routerAccount?.resetCards?.blockedUntil ?? 0) * 1_000 > now());
  const next = () => urgent() ?? cards()[0];
  const filters = (): { id: ResetCardFilter; label: string; count: number }[] => [
    { id: "all", label: t("account.usage.resetCards.filterAll"), count: cards().length },
    ...(["claude", "codex"] as const).map((id) => ({
      id,
      label: agentProviderName(id),
      count: cards().filter((entry) => entry.row.provider === id).length,
    })),
    ...(props.actions
      ? [
          {
            id: "scheduled" as const,
            label: t("account.usage.resetCards.filterScheduled"),
            count: props.actions.state.schedules.length,
          },
        ]
      : []),
  ];

  const toggle = (key: string, kind: "schedule" | "now", expiresAt: number | null) => {
    setMode("exhausted");
    setAt(
      localInputValue(expiresAt === null ? now() / 1_000 + BEFORE_EXPIRY_SECONDS : expiresAt - BEFORE_EXPIRY_SECONDS),
    );
    setOpen((current) => (current?.key === key && current.kind === kind ? null : { key, kind }));
  };
  const time = (expiresAt: number | null): number | null => {
    if (mode() === "exhausted") return null;
    if (mode() === "beforeExpiry") return expiresAt === null ? null : expiresAt - BEFORE_EXPIRY_SECONDS;
    const parsed = Date.parse(at());
    return Number.isFinite(parsed) && parsed > now() ? Math.floor(parsed / 1_000) : null;
  };
  const submit = (connectionId: string, expiresAt: number | null) => {
    const value = time(expiresAt);
    if (mode() !== "exhausted" && value === null) return;
    props.actions?.onSchedule({ connectionId, mode: mode(), at: value });
    setOpen(null);
  };

  return (
    <section class="reset-card-overview">
      <header class="reset-card-overview-heading">
        <div>
          <h2>{t("account.usage.resetCards.title")}</h2>
          <p>
            {t("account.usage.resetCards.summary", {
              count: cards().length,
              soon: cards().filter((entry) => soon(entry.card.expiresAt)).length,
            })}
          </p>
        </div>
        <Show when={props.onPinChange}>
          <Button type="button" variant="ghost" size="sm" onClick={() => props.onPinChange?.(!props.pinned)}>
            <Show when={props.pinned} fallback={<Pin aria-hidden="true" />}>
              <PinOff aria-hidden="true" />
            </Show>
            {t(props.pinned ? "account.usage.resetCards.unpin" : "account.usage.resetCards.pin")}
          </Button>
        </Show>
      </header>
      <Show when={next()} fallback={<p class="reset-card-advice">{t("account.usage.resetCards.empty")}</p>}>
        {(entry) => (
          <div class="reset-card-advice" data-recommended={urgent() ? "true" : undefined}>
            <span class="reset-card-help">{t("account.usage.resetCards.recommendation")}</span>
            <strong>
              {urgent()
                ? t("account.usage.resetCards.useNow", { name: entry().row.name })
                : t("account.usage.resetCards.keep", { name: entry().row.name })}
            </strong>
            <span class="reset-card-expiry-date">
              {t("account.usage.resetCards.expires", {
                time: formatUsageReset(entry().card.expiresAt, text) ?? "—",
              })}
            </span>
          </div>
        )}
      </Show>
      <div class="reset-card-filters">
        <For each={filters()} keyed={(item) => item.id}>
          {(item) => (
            <Button
              type="button"
              size="sm"
              variant={filter() === item().id ? "secondary" : "ghost"}
              aria-pressed={filter() === item().id ? "true" : "false"}
              onClick={() => setFilter(item().id)}
            >
              {item().label} {item().count}
            </Button>
          )}
        </For>
      </div>
      <ol class="reset-card-overview-list">
        <For each={shown()} keyed={(entry) => entry.key}>
          {(entry) => (
            <li class="reset-card-expiry" data-soon={soon(entry().card.expiresAt) ? "true" : undefined}>
              <span class="reset-card-rank">{entry().rank}</span>
              <span class="reset-card-identity">
                <span class="reset-card-account">
                  <ProviderLogo provider={entry().row.provider} class="reset-card-account-logo" />
                  <strong>{entry().row.name}</strong>
                </span>
                <span class="reset-card-expiry-date">
                  {entry().card.expiresAt === null
                    ? t("account.usage.resetCards.noExpiry")
                    : t("account.usage.resetCards.expires", {
                        time: formatUsageReset(entry().card.expiresAt, text) ?? "—",
                      })}
                </span>
              </span>
              <strong class="reset-card-time">{formatUsageResetIn(entry().card.expiresAt, now(), text) ?? "—"}</strong>
              <Show when={entry().first ? props.actions : undefined}>
                {(actions) => (
                  <div class="reset-card-actions">
                    <Show when={scheduleOf(entry().connectionId)}>
                      {(schedule) => (
                        <>
                          <span class="reset-card-help">
                            {t("account.usage.resetCards.scheduled", {
                              when:
                                schedule().at === null
                                  ? t(MODE_KEYS[schedule().mode])
                                  : (formatUsageReset(schedule().at, text) ?? "—"),
                            })}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={actions().busy}
                            onClick={() => actions().onCancel(entry().connectionId)}
                          >
                            {t("account.usage.resetCards.cancelSchedule")}
                          </Button>
                        </>
                      )}
                    </Show>
                    <Show when={resultOf(entry().connectionId)}>
                      {(result) => <span class="reset-card-help">{t(OUTCOME_KEYS[result().outcome])}</span>}
                    </Show>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={actions().busy}
                      onClick={() => toggle(entry().key, "schedule", entry().card.expiresAt)}
                    >
                      {t("account.usage.resetCards.schedule")}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={actions().busy}
                      onClick={() => toggle(entry().key, "now", entry().card.expiresAt)}
                    >
                      {t("account.usage.resetCards.resetNow")}
                    </Button>
                  </div>
                )}
              </Show>
              <Show when={open()?.key === entry().key && open()?.kind}>
                {(kind) => (
                  <div class="reset-card-panel">
                    <Show when={kind() === "schedule"}>
                      <div class="reset-card-filters">
                        <For each={["exhausted", "beforeExpiry", "at"] as const}>
                          {(option) => (
                            <Button
                              type="button"
                              variant={mode() === option ? "default" : "ghost"}
                              aria-pressed={mode() === option ? "true" : "false"}
                              disabled={option === "beforeExpiry" && entry().card.expiresAt === null}
                              onClick={() => setMode(option)}
                            >
                              {t(MODE_KEYS[option])}
                            </Button>
                          )}
                        </For>
                      </div>
                      <Show when={mode() === "at"}>
                        <Input
                          type="datetime-local"
                          aria-label={t("account.usage.resetCards.atTime")}
                          value={at()}
                          onValueChange={setAt}
                        />
                      </Show>
                    </Show>
                    <p class="reset-card-help">{t("account.usage.resetCards.irreversible")}</p>
                    <div class="reset-card-actions">
                      <Button
                        type="button"
                        onClick={() => {
                          if (kind() === "schedule") submit(entry().connectionId, entry().card.expiresAt);
                          else {
                            props.actions?.onResetNow(entry().connectionId);
                            setOpen(null);
                          }
                        }}
                      >
                        {t(
                          kind() === "schedule"
                            ? "account.usage.resetCards.confirmSchedule"
                            : "account.usage.resetCards.confirmReset",
                        )}
                      </Button>
                      <Button type="button" variant="ghost" onClick={() => setOpen(null)}>
                        {t("account.usage.resetCards.close")}
                      </Button>
                    </div>
                  </div>
                )}
              </Show>
            </li>
          )}
        </For>
      </ol>
      <Show when={filter() !== "scheduled" && quotaOnly().length > 0}>
        <h3 class="reset-card-help">{t("account.usage.resetCards.quotaSection")}</h3>
        <ul class="reset-card-overview-list">
          <For each={quotaOnly()}>
            {(entry) => (
              <li class="reset-card-quota">
                <span class="reset-card-account">
                  <ProviderLogo provider={entry.row.provider} class="reset-card-account-logo" />
                  {entry.row.name}
                </span>
                <span class="reset-card-expiry-date">
                  {t("account.usage.resetCards.quotaResets", {
                    time: formatUsageReset(entry.card.expiresAt, text) ?? "—",
                  })}
                </span>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <For each={props.rows.filter((row) => row.routerAccount?.resetCards?.available === null)}>
        {(row) => (
          <p>
            {row.name}: {t("account.usage.resetCards.unknown")}
          </p>
        )}
      </For>
      <Show when={props.actions}>
        <p class="reset-card-help">{t("account.usage.resetCards.autoUse")}</p>
      </Show>
      <p class="reset-card-help">{t("account.usage.resetCards.help")}</p>
    </section>
  );
}
