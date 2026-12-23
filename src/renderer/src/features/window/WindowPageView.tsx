import { ResetCardOverview } from "@openbot/ui/features/account/ResetCardOverview";
import { ResetCardSoonest } from "@openbot/ui/features/account/ResetCardSoonest";
import { PageHeader } from "@openbot/ui/features/window/PageHeader";
import { useText } from "@openbot/ui/text";
import { Loading, Match, Show, Switch } from "solid-js";
import { useLayout } from "../../layout";
import { AgentUsagePanel, CrmPage, DashboardPage, EmailPage, LibraryPanel, WorkflowsPage } from "../../lazy-views";
import { SkillsMarketplace } from "../../WorkspaceOverlays";
import type { FollowUpSearch } from "../follow-ups/FollowUps";
import { SchedulePanel } from "../schedule/SchedulePanel";
import { useServers } from "../servers/servers-context";
import { usePlanLimitRows } from "../usage/plan-limit-rows";
import { useResetCardActions } from "../usage/reset-card-actions";
import { UsageMachine } from "../usage/UsageMachine";
import { useUsage } from "../usage/usage-context";
import { CreditsPage } from "./CreditsPage";
import { createPageHeaderFrame } from "./page-header-frame";
import { SettingsPage } from "./SettingsPage";
import { type SettingsKind, useWindowPage } from "./window-page-context";

export function WindowPageView(props: { followUps: FollowUpSearch | undefined }) {
  const { t } = useText();
  const windowPage = useWindowPage();
  const usage = useUsage();
  const resetCardRows = usePlanLimitRows();
  const headerFrame = createPageHeaderFrame();
  const { servers } = useServers();
  const layout = useLayout();
  const resetActions = useResetCardActions(
    () =>
      usage.state.view === "reset-cards" &&
      servers().find((server) => server.id === usage.state.serverId)?.kind === "local",
  );
  const settingsKind = (): SettingsKind | null => {
    const page = windowPage.page();
    if (page === "settings") return "personal";
    return page === "server-settings" ? "server" : null;
  };
  const hostName = (serverId: string) =>
    servers().find((server) => server.id === serverId)?.name ?? t("app.page.serverFallback");
  return (
    <Show
      when={windowPage.page() !== "pricing"}
      fallback={<div class="window-page-portal" ref={windowPage.setPricingMount} />}
    >
      <Show when={windowPage.page() !== "credits"} fallback={<CreditsPage />}>
        <Show
          when={settingsKind() ? null : usage.state.serverId}
          fallback={
            <Show when={settingsKind()} keyed fallback={<SkillsMarketplace />}>
              {(kind) => <SettingsPage kind={kind} followUps={props.followUps} />}
            </Show>
          }
        >
          {(serverId) => (
            <Switch
              fallback={
                <Loading>
                  <AgentUsagePanel
                    serverId={serverId()}
                    hostName={hostName(serverId())}
                    agentId={usage.state.agentId}
                    onBack={usage.closeUsage}
                    machine={
                      <>
                        <ResetCardSoonest
                          rows={resetCardRows()}
                          onOpen={(button) => usage.openResetCards(serverId(), button)}
                        />
                        <UsageMachine serverId={serverId()} />
                      </>
                    }
                  />
                </Loading>
              }
            >
              <Match when={usage.state.view === "reset-cards"}>
                <main class="reset-cards-page">
                  <PageHeader
                    title={t("account.usage.resetCards.all")}
                    hostName={hostName(serverId())}
                    onBack={usage.closeUsage}
                    frame={headerFrame()}
                  />
                  <ResetCardOverview
                    rows={resetCardRows()}
                    pinned={layout.railPinned().includes("reset-cards")}
                    onPinChange={(pinned) => layout.setRailPinned("reset-cards", pinned)}
                    actions={resetActions()}
                  />
                </main>
              </Match>
              <Match when={usage.state.view === "schedule"}>
                <SchedulePanel serverId={serverId()} hostName={hostName(serverId())} onBack={usage.closeUsage} />
              </Match>
              <Match when={usage.state.view === "workflows"}>
                <Loading>
                  <WorkflowsPage serverId={serverId()} />
                </Loading>
              </Match>
              <Match when={usage.state.view === "library"}>
                <Loading>
                  <LibraryPanel serverId={serverId()} />
                </Loading>
              </Match>
              <Match when={usage.state.view === "crm"}>
                <Loading>
                  <CrmPage serverId={serverId()} />
                </Loading>
              </Match>
              <Match when={usage.state.view === "dashboard"}>
                <Loading>
                  <DashboardPage serverId={serverId()} />
                </Loading>
              </Match>
              <Match when={usage.state.view === "email"}>
                <Loading>
                  <EmailPage serverId={serverId()} />
                </Loading>
              </Match>
            </Switch>
          )}
        </Show>
      </Show>
    </Show>
  );
}
