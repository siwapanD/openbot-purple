import type { WorkReport, WorkReportInput } from "@openbot/contracts/ipc";
import { currentText } from "@openbot/ui/text";
import { createEffect, createMemo, createSignal, onCleanup } from "solid-js";

export interface WorkReportSource {
  available: () => boolean;
  read: (input: WorkReportInput, serverId: string) => Promise<WorkReport>;
}

export interface WorkReportTarget {
  input: WorkReportInput;
  version: string;
}

interface ReadReport {
  taskId: string;
  report: WorkReport | null;
  error: string | null;
}

export function createWorkReport(deps: {
  source: () => WorkReportSource | undefined;
  serverId: () => string;
  target: () => WorkReportTarget | null;
}) {
  const [shown, setShown] = createSignal<ReadReport | null>(null);
  let request = 0;
  const source = () => (deps.source()?.available() ? deps.source() : undefined);

  async function read(from: WorkReportSource, input: WorkReportInput, serverId: string): Promise<void> {
    const current = ++request;
    try {
      const report = await from.read(input, serverId);
      if (current === request) setShown({ taskId: input.taskId, report, error: null });
    } catch (failure) {
      if (current !== request) return;
      const { t, errorMessage } = currentText();
      const error = errorMessage(failure, t("conversation.tasks.detail.error"));
      setShown((previous) =>
        previous?.taskId === input.taskId && previous.report ? previous : { taskId: input.taskId, report: null, error },
      );
    }
  }

  const target = createMemo(deps.target, {
    equals: (before, after) => before?.version === after?.version && before?.input.taskId === after?.input.taskId,
  });

  createEffect(
    () => ({ from: source(), serverId: deps.serverId(), wanted: target() }),
    ({ from, serverId, wanted }) => {
      if (from && wanted) void read(from, wanted.input, serverId);
      else {
        request++;
        setShown(null);
      }
    },
  );

  onCleanup(() => {
    request++;
  });

  return () => {
    const current = shown();
    const mine = current?.taskId === target()?.input.taskId ? current : null;
    return { available: source() !== undefined, report: mine?.report ?? null, error: mine?.error ?? null };
  };
}
