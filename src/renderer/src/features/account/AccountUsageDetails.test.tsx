import { accountUsageProviderRows } from "@openbot/ui/features/account/account-usage-view";
import { PageRail } from "@openbot/ui/features/window/PageRail";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { expect, it, vi } from "vitest";

function accountRows() {
  return accountUsageProviderRows({
    limits: [
      {
        id: "codex",
        primary: null,
        secondary: null,
        readFailed: true,
        routerAccount: {
          connectionId: "test-account",
          label: "Test account",
          resetCards: {
            available: 2,
            blockedUntil: null,
            recommended: false,
            cards: [
              { grantedAt: null, expiresAt: null },
              { grantedAt: null, expiresAt: 2_050_000_000 },
            ],
          },
        },
      },
    ],
  });
}

function renderRail(usageRows: ReturnType<typeof accountRows>, onUsage: () => void = vi.fn()) {
  render(() => (
    <PageRail
      hidden={false}
      current="agents"
      pinned={[]}
      onPinChange={vi.fn()}
      usageRows={usageRows}
      onAgents={vi.fn()}
      onUsage={onUsage}
      onSettings={vi.fn()}
      help={null}
    />
  ));
}

async function openUsageCard() {
  fireEvent.click(await screen.findByRole("button", { name: /Test account/u }));
}

it("opens and closes reset card details when the quota windows are unavailable", async () => {
  renderRail(accountRows());
  await openUsageCard();

  const button = await screen.findByRole("button", { name: /^Reset cards\s*2$/u });
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByText("First card expires in")).toBeVisible();
  fireEvent.click(button);
  expect(await screen.findByText("Expiry not reported")).toBeVisible();
  expect(button).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(button);
  flush();
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Expiry not reported")).not.toBeInTheDocument();
});

it("opens the reset cards of one of many accounts without leaving for Usage history", async () => {
  const onUsage = vi.fn();
  const [account] = accountRows();
  const routerAccount = account?.routerAccount;
  if (!account || !routerAccount) throw new Error("Missing test account");
  renderRail(
    Array.from({ length: 6 }, (_, index) => ({
      ...account,
      name: `Test account ${index + 1}`,
      accountName: `Test account ${index + 1}`,
      routerAccount: { ...routerAccount, connectionId: `test-account-${index + 1}` },
    })),
    onUsage,
  );
  await openUsageCard();
  fireEvent.click(await screen.findByText("Test account 2"));
  fireEvent.click(await screen.findByRole("button", { name: /^Reset cards\s*2$/u }));
  expect(await screen.findByText("Expiry not reported")).toBeVisible();
  expect(onUsage).not.toHaveBeenCalled();
});

it.each([
  { available: null, cards: [], message: "Could not read reset cards." },
  { available: 0, cards: [], message: "No reset cards available." },
])("shows an honest reset-card state when available is $available", async ({ available, cards, message }) => {
  const rows = accountRows();
  const resetCards = rows[0]?.routerAccount?.resetCards;
  if (!resetCards) throw new Error("Missing reset cards");
  resetCards.available = available;
  resetCards.cards = cards;
  renderRail(rows);
  await openUsageCard();
  fireEvent.click(await screen.findByRole("button", { name: /^Reset cards/u }));
  expect(await screen.findByText(message)).toBeVisible();
  expect(screen.queryByText(/Ask your agent to use a card/u)).not.toBeInTheDocument();
});

it("shows the recommended account and sorts dated cards before unknown expiry", async () => {
  const rows = accountRows();
  const resetCards = rows[0]?.routerAccount?.resetCards;
  if (!resetCards) throw new Error("Missing reset cards");
  resetCards.recommended = true;
  resetCards.available = 3;
  resetCards.cards.push({ grantedAt: null, expiresAt: 2_000_000_000 });
  renderRail(rows);
  await openUsageCard();
  fireEvent.click(await screen.findByRole("button", { name: /^Reset cards\s*3$/u }));
  expect(await screen.findByText(/Reset recommended/u)).toBeVisible();
  const entries = await screen.findAllByText(/^(Expires |Expiry not reported$)/u);
  expect(entries).toHaveLength(3);
  expect(entries[2]).toHaveTextContent("Expiry not reported");
  expect(screen.getByText(/9Router selects the card/u)).toBeVisible();
});
