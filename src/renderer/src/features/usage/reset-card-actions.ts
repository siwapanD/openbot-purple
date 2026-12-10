import type { ResetSchedules } from "@openbot/contracts/ipc";
import type { ResetCardActions } from "@openbot/ui/features/account/ResetCardOverview";
import { createEffect, createSignal } from "solid-js";
import { appPort } from "../../app-port";

const REFRESH_MS = 30_000;

export function useResetCardActions(enabled: () => boolean): () => ResetCardActions | undefined {
  const [state, setState] = createSignal<ResetSchedules>({ schedules: [], results: [] });
  const [busy, setBusy] = createSignal(false);
  const refresh = () =>
    void appPort()
      .nineRouter.resetSchedules()
      .then(setState)
      .catch(() => {});
  createEffect(enabled, (active) => {
    if (!active) return;
    refresh();
    const timer = window.setInterval(refresh, REFRESH_MS);
    return () => window.clearInterval(timer);
  });
  const send = (call: () => Promise<ResetSchedules>) => {
    setBusy(true);
    void call()
      .then(setState)
      .catch(refresh)
      .finally(() => setBusy(false));
  };
  return () =>
    enabled()
      ? {
          state: state(),
          busy: busy(),
          onSchedule: (schedule) => send(() => appPort().nineRouter.scheduleReset(schedule)),
          onCancel: (connectionId) => send(() => appPort().nineRouter.cancelReset({ connectionId })),
          onResetNow: (connectionId) => send(() => appPort().nineRouter.resetNow({ connectionId })),
        }
      : undefined;
}
