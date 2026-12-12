import {
  isResetResult,
  isResetSchedule,
  type ResetOutcome,
  type ResetResult,
  type ResetSchedule,
  type ResetSchedules,
} from "@openbot/contracts/ipc";
import { isDynamicRecord } from "@openbot/contracts/runtime-values";
import { Effect } from "effect";
import type { NineRouterUsage } from "../backend/agent/nine-router-usage";
import { PreferenceStore } from "./preference-file";

export const RESET_SCHEDULE_PREFERENCE_FILE = "reset-card-schedules.json";

const TICK_MS = 60_000;
const EXHAUSTED_CHECK_MS = 5 * 60_000;
const LATE_LIMIT_MS = 15 * 60_000;
const AUTO_USE_MS = 15 * 60_000;
const REDEEM_PAUSE_MS = 2 * 60_000;

type Redeemer = Pick<NineRouterUsage, "read" | "resetState" | "redeemForOwner">;

function decodeStored(parsed: unknown): ResetSchedules | null {
  if (!isDynamicRecord(parsed) || !Array.isArray(parsed.schedules) || !Array.isArray(parsed.results)) return null;
  return { schedules: parsed.schedules.filter(isResetSchedule), results: parsed.results.filter(isResetResult) };
}

export class ResetCardScheduleService {
  readonly #store: PreferenceStore<ResetSchedules>;
  readonly #redeemer: () => Redeemer | undefined;
  readonly #now: () => number;
  readonly #onAutoUsed: (() => void) | undefined;
  readonly #checked = new Map<string, number>();
  readonly #redeemedAt = new Map<string, number>();
  readonly #autoUsed = new Map<string, number>();
  #timer: ReturnType<typeof setInterval> | undefined;
  #running: Promise<void> | undefined;

  constructor(options: {
    path: string;
    redeemer: () => Redeemer | undefined;
    now?: () => number;
    onAutoUsed?: () => void;
  }) {
    this.#redeemer = options.redeemer;
    this.#onAutoUsed = options.onAutoUsed;
    this.#now = options.now ?? Date.now;
    this.#store = new PreferenceStore<ResetSchedules>({
      path: options.path,
      defaultValue: { schedules: [], results: [] },
      decode: decodeStored,
    });
  }

  readonly load = () =>
    this.#store.load().pipe(
      Effect.tap(() =>
        Effect.sync(() => {
          this.#timer = setInterval(() => void this.run(), TICK_MS);
          this.#timer.unref?.();
        }),
      ),
    );

  dispose(): void {
    clearInterval(this.#timer);
  }

  get(): ResetSchedules {
    return this.#store.get();
  }

  async schedule(schedule: ResetSchedule): Promise<ResetSchedules> {
    this.#checked.delete(schedule.connectionId);
    const { schedules, results } = this.#store.get();
    await this.#save({
      schedules: [...schedules.filter((item) => item.connectionId !== schedule.connectionId), schedule],
      results: results.filter((item) => item.connectionId !== schedule.connectionId),
    });
    return this.get();
  }

  async cancel(connectionId: string): Promise<ResetSchedules> {
    const { schedules, results } = this.#store.get();
    await this.#save({ schedules: schedules.filter((item) => item.connectionId !== connectionId), results });
    return this.get();
  }

  async resetNow(connectionId: string): Promise<ResetSchedules> {
    await this.cancel(connectionId);
    await this.#redeem(connectionId);
    return this.get();
  }

  run(): Promise<void> {
    this.#running ??= this.#runDue()
      .then(() => this.#useExpiring())
      .finally(() => {
        this.#running = undefined;
      });
    return this.#running;
  }

  async #runDue(): Promise<void> {
    for (const schedule of this.#store.get().schedules) {
      if (!(await this.#due(schedule))) continue;
      if (!this.#store.get().schedules.includes(schedule)) continue;
      await this.cancel(schedule.connectionId);
      if (schedule.at !== null && this.#now() - schedule.at * 1000 > LATE_LIMIT_MS)
        await this.#record(schedule.connectionId, "missed");
      else await this.#redeem(schedule.connectionId);
    }
  }

  async #useExpiring(): Promise<void> {
    const redeemer = this.#redeemer();
    if (!redeemer) return;
    const usage = await Effect.runPromise(redeemer.read(true)).catch(() => undefined);
    for (const { routerAccount } of usage?.limits ?? []) {
      if (!routerAccount?.resetCards) continue;
      const { connectionId, resetCards } = routerAccount;
      const expiring = resetCards.cards.flatMap(({ expiresAt }) => {
        if (expiresAt === null) return [];
        const left = expiresAt * 1000 - this.#now();
        return left > 0 && left <= AUTO_USE_MS ? [expiresAt] : [];
      });
      const [soonest] = expiring;
      if (soonest === undefined) continue;
      const plannedInTime = this.#store
        .get()
        .schedules.some((item) => item.connectionId === connectionId && item.at !== null && item.at <= soonest);
      if (plannedInTime) continue;
      if (this.#now() - (this.#redeemedAt.get(connectionId) ?? 0) < REDEEM_PAUSE_MS) continue;
      const attempt = `${connectionId}:${soonest}`;
      if (expiring.length >= (this.#autoUsed.get(attempt) ?? Number.POSITIVE_INFINITY)) continue;
      const outcome = await this.#redeem(connectionId);
      if (outcome !== "failed") this.#autoUsed.set(attempt, expiring.length);
      if (outcome === "reset") this.#onAutoUsed?.();
    }
  }

  async #due(schedule: ResetSchedule): Promise<boolean> {
    if (schedule.at !== null) return this.#now() >= schedule.at * 1000;
    if (this.#now() - (this.#checked.get(schedule.connectionId) ?? 0) < EXHAUSTED_CHECK_MS) return false;
    this.#checked.set(schedule.connectionId, this.#now());
    const redeemer = this.#redeemer();
    if (!redeemer) return false;
    return Effect.runPromise(redeemer.resetState(schedule.connectionId)).then(
      (state) => !!state && (state.available ?? 0) > 0 && (state.blockedUntil ?? 0) * 1000 > this.#now(),
      () => false,
    );
  }

  async #redeem(connectionId: string): Promise<ResetOutcome> {
    this.#redeemedAt.set(connectionId, this.#now());
    const redeemer = this.#redeemer();
    const outcome = redeemer
      ? await Effect.runPromise(redeemer.redeemForOwner(connectionId)).catch(() => "failed" as const)
      : "unavailable";
    await this.#record(connectionId, outcome);
    return outcome;
  }

  async #record(connectionId: string, outcome: ResetOutcome): Promise<void> {
    const { schedules, results } = this.#store.get();
    const result: ResetResult = { connectionId, outcome, finishedAt: Math.floor(this.#now() / 1000) };
    await this.#save({
      schedules,
      results: [...results.filter((item) => item.connectionId !== connectionId), result].slice(-50),
    });
  }

  #save(next: ResetSchedules): Promise<unknown> {
    return Effect.runPromise(this.#store.set(next));
  }
}
