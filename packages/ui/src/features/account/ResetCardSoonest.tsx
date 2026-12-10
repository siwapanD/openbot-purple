import { ProviderLogo } from "@openbot/brand";
import { agentProviderName } from "@openbot/contracts/agent-providers";
import { Button } from "@openbot/ui";
import { createSignal, onCleanup, Show } from "solid-js";
import { useText } from "../../text";
import { type AccountUsageProviderRow, formatUsageResetIn } from "./account-usage-view";
import { orderedResetCards } from "./reset-card-order";

export function ResetCardSoonest(props: {
  rows: readonly AccountUsageProviderRow[];
  onOpen: (button: HTMLElement) => void;
}) {
  const text = useText();
  const [now, setNow] = createSignal(Date.now());
  const timer = window.setInterval(() => setNow(Date.now()), 30_000);
  onCleanup(() => window.clearInterval(timer));
  const soonest = () => orderedResetCards(props.rows, now() / 1_000).find((entry) => entry.kind === "card");
  return (
    <Show when={soonest()}>
      {(entry) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          title={entry().row.name}
          onClick={(event) => props.onOpen(event.currentTarget)}
        >
          <ProviderLogo provider={entry().row.provider} class="reset-card-account-logo" />
          {text.t("account.usage.resetCards.soonest", {
            name: agentProviderName(entry().row.provider),
            time: formatUsageResetIn(entry().card.expiresAt, now(), text) ?? "—",
          })}
        </Button>
      )}
    </Show>
  );
}
