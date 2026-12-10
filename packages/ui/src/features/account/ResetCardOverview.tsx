import { ProviderLogo } from "@openbot/brand";
import { createSignal, For, onCleanup, Show } from "solid-js";
import { useText } from "../../text";
import { type AccountUsageProviderRow, formatUsageReset, formatUsageResetIn } from "./account-usage-view";
import { orderedResetCards } from "./reset-card-order";

export function ResetCardOverview(props: { rows: readonly AccountUsageProviderRow[] }) {
  const text = useText();
  const { t } = text;
  const [now, setNow] = createSignal(Date.now());
  const timer = window.setInterval(() => setNow(Date.now()), 30_000);
  onCleanup(() => window.clearInterval(timer));
  const entries = () => orderedResetCards(props.rows);
  const recommended = () => props.rows.find((row) => row.routerAccount?.resetCards?.recommended);
  return (
    <section class="reset-card-overview">
      <header class="reset-card-overview-heading">
        <div>
          <h2>{t("account.usage.resetCards.title")}</h2>
          <p>{t("account.usage.resetCards.orderHint")}</p>
        </div>
        <span class="reset-card-total">
          <strong>{entries().length}</strong>
          {t("account.usage.resetCards.listed")}
        </span>
      </header>
      <div class="reset-card-advice">
        <Show when={recommended()} fallback={<p class="reset-card-status">{t("account.usage.resetCards.wait")}</p>}>
          {(row) => (
            <p class="reset-card-status" data-recommended="true">
              {t("account.usage.resetCards.useAccount", { name: row().name })}
            </p>
          )}
        </Show>
      </div>
      <ol class="reset-card-overview-list">
        <For each={entries()}>
          {(entry, index) => (
            <li
              class="reset-card-expiry"
              data-soon={
                entry.card.expiresAt !== null &&
                entry.card.expiresAt * 1000 > now() &&
                entry.card.expiresAt * 1000 - now() <= 86_400_000
                  ? "true"
                  : undefined
              }
            >
              <span class="reset-card-rank">{index() + 1}</span>
              <span class="reset-card-account">
                <ProviderLogo provider={entry.row.provider} class="reset-card-account-logo" />
                <strong>{entry.row.name}</strong>
              </span>
              <strong class="reset-card-time">{formatUsageResetIn(entry.card.expiresAt, now(), text) ?? "—"}</strong>
              <span class="reset-card-expiry-date">
                {entry.card.expiresAt === null
                  ? t("account.usage.resetCards.noExpiry")
                  : t(
                      entry.row.provider === "claude"
                        ? "account.usage.resetCards.quotaResets"
                        : "account.usage.resetCards.expires",
                      {
                        time: formatUsageReset(entry.card.expiresAt, text) ?? "—",
                      },
                    )}
              </span>
            </li>
          )}
        </For>
      </ol>
      <Show when={entries().length === 0}>
        <p>{t("account.usage.resetCards.empty")}</p>
      </Show>
      <For each={props.rows.filter((row) => row.routerAccount?.resetCards?.available === null)}>
        {(row) => (
          <p>
            {row.name}: {t("account.usage.resetCards.unknown")}
          </p>
        )}
      </For>
      <p class="reset-card-help">{t("account.usage.resetCards.confirm")}</p>
    </section>
  );
}
