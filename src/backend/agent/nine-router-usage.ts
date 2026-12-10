import { readFile } from "node:fs/promises";
import type { AgentProviderId } from "@openbot/contracts/agent-providers";
import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import {
  type AccountUsage,
  type AccountUsageGroup,
  type AccountUsageLimit,
  type AccountUsageWindow,
  MAX_USAGE_GROUPS,
  type RouterResetCards,
} from "@openbot/contracts/ipc";
import { type DynamicRecord, isDynamicRecord } from "@openbot/contracts/runtime-values";
import { redactText } from "@openbot/logging";
import { Effect, Schema, Semaphore } from "effect";
import { UsageReadGate } from "./usage-read-gate";

const providers = new Map<string, AgentProviderId>([
  ["antigravity", "antigravity"],
  ["claude", "claude"],
  ["codex", "codex"],
  ["github", "copilot"],
  ["grok-cli", "grok"],
  ["kimi", "kimi"],
]);

const quotaReadFailed = () => new NineRouterUsageFailed({ cause: new Error("Could not read 9Router quota.") });

class NineRouterUsageFailed extends Schema.TaggedError<NineRouterUsageFailed>()("NineRouterUsageFailed", {
  cause: Schema.Defect(),
}) {}

export class NineRouterUsage {
  readonly #gate = new UsageReadGate();
  #usage: { public: AccountUsage; local: AccountUsage } | undefined;
  #cookie: string | undefined;
  #loginAfter = 0;
  readonly #login = Semaphore.makeUnsafe(1);
  readonly #redemption = Semaphore.makeUnsafe(1);
  readonly #attempts = new Map<string, number>();

  constructor(
    private readonly baseUrl: string,
    private readonly passwordSource: string | (() => string | undefined) | undefined,
  ) {}

  readonly read = Effect.fn("NineRouterUsage.read")((local = false) =>
    this.#gate
      .run({
        kept: () => this.#usage,
        read: Effect.tryPromise({
          try: async (signal) => {
            const { get, connections, labels } = await this.#session(signal);
            const byProvider = new Map<AgentProviderId, RouterQuotaGroup[]>();
            const localLimits: AccountUsageLimit[] = [];
            const pending = [...connections];
            const totals = new Map<AgentProviderId, number>();
            const numbers = pending.map(([, provider]) => {
              const number = (totals.get(provider) ?? 0) + 1;
              totals.set(provider, number);
              return number;
            });
            for (let index = 0; index < pending.length; index += 4) {
              const readings = await Promise.all(
                pending.slice(index, index + 4).map(async ([id, provider], offset) => {
                  const prefix = (totals.get(provider) ?? 0) > 1 ? `9Router #${numbers[index + offset]}` : "9Router";
                  const label = labels.get(id);
                  const displayName = label && !label.includes("@") ? `${redactText(label)} (${prefix})` : prefix;
                  const routerAccount = { connectionId: id, label: displayName };
                  const [response, credits] = await Promise.all([
                    get(`/api/usage/${encodeURIComponent(id)}`),
                    provider === "codex"
                      ? get(resetCreditsPath(id))
                          .then(readOptionalJson)
                          .catch(() => null)
                      : null,
                  ]);
                  if (!response.ok && response.status !== 401 && response.status !== 403) {
                    await response.body?.cancel();
                    return {
                      provider,
                      groups: [],
                      routerAccount,
                      failed: response.status !== 404,
                      resetCards: undefined,
                    };
                  }
                  const body = await readJson(response);
                  const groups = usageGroups(body, prefix);
                  return {
                    provider,
                    groups,
                    routerAccount,
                    failed: false,
                    resetCards: accountResetCards(provider, groups, body, credits),
                  };
                }),
              );
              for (const { provider, groups, routerAccount, failed, resetCards } of readings) {
                if (failed && !byProvider.has(provider)) byProvider.set(provider, []);
                if (failed || groups.length || resetCards) {
                  const session = groups.find((group) => group.primary.windowDurationMins === 300);
                  const weekly = groups.find((group) => group.primary.windowDurationMins === 10_080);
                  const extra = groups.filter((group) => group !== session && group !== weekly);
                  localLimits.push({
                    id: provider,
                    routerAccount: resetCards ? { ...routerAccount, resetCards } : routerAccount,
                    primary: (session ?? (weekly ? undefined : extra[0]))?.primary ?? null,
                    secondary: (weekly ?? (session ? undefined : extra[1]))?.primary ?? null,
                    ...(extra.length
                      ? {
                          groups: groups
                            .map((group) => ({ ...group, name: group.name.split(" · ").at(-1) ?? group.name }))
                            .slice(0, MAX_USAGE_GROUPS),
                        }
                      : {}),
                    ...(failed ? { readFailed: true } : {}),
                  });
                }
                if (groups.length === 0) continue;
                const previous = byProvider.get(provider) ?? [];
                byProvider.set(provider, [...previous, ...groups]);
              }
            }
            const summarize = (readings: Map<AgentProviderId, RouterQuotaGroup[]>): AccountUsage => ({
              limits: [...readings].map(([id, groups]) => {
                if (groups.length === 0) return { id, primary: null, secondary: null, readFailed: true };
                const worst = groups.reduce((left, right) =>
                  right.primary.usedPercent > left.primary.usedPercent ? right : left,
                );
                return {
                  id,
                  primary: worst.primary,
                  secondary: null,
                  groups: groups.slice(0, MAX_USAGE_GROUPS),
                };
              }),
            });
            const recommended = localLimits
              .flatMap(({ id, routerAccount }) =>
                id === "codex" && routerAccount?.resetCards && eligibleReset(routerAccount.resetCards)
                  ? [routerAccount.resetCards]
                  : [],
              )
              .sort(compareResetPriority)[0];
            if (recommended) recommended.recommended = true;
            return { public: summarize(byProvider), local: { limits: localLimits } };
          },
          catch: quotaReadFailed,
        }).pipe(
          Effect.tap((usage) =>
            Effect.sync(() => {
              this.#usage = usage;
            }),
          ),
        ),
      })
      .pipe(
        Effect.flatMap((usage) =>
          usage ? Effect.succeed(local ? usage.local : usage.public) : Effect.fail(quotaReadFailed()),
        ),
      ),
  );

  readonly verify = Effect.fn("NineRouterUsage.verify")(() =>
    Effect.tryPromise({
      try: async (signal) => {
        await this.#session(signal);
      },
      catch: quotaReadFailed,
    }),
  );

  readonly resetState = Effect.fn("NineRouterUsage.resetState")((id: string) =>
    Effect.tryPromise({
      try: async (signal) => {
        const { get, connections } = await this.#session(signal);
        const provider = connections.get(id);
        if (provider !== "codex" && provider !== "claude") return null;
        const [usage, codexCredits] = await Promise.all([
          get(`/api/usage/${encodeURIComponent(id)}`).then(readOptionalJson),
          provider === "codex" ? get(resetCreditsPath(id)).then(readOptionalJson) : null,
        ]);
        if (!usage) return null;
        const reading = accountResetCards(provider, usageGroups(usage), usage, codexCredits);
        if (!reading) return null;
        const grants = usage.resetCredits;
        const grantId = isDynamicRecord(grants) && typeof grants.nextGrantId === "string" ? grants.nextGrantId : null;
        return { ...reading, provider, grantId };
      },
      catch: quotaReadFailed,
    }),
  );

  readonly redeemForOwner = Effect.fn("NineRouterUsage.redeemForOwner")((id: string) =>
    this.#redemption.withPermit(
      Effect.gen({ self: this }, function* () {
        if (Date.now() - (this.#attempts.get(id) ?? 0) < 60_000) return "checkBeforeRetry" as const;
        const state = yield* this.resetState(id);
        if (!state || (state.available ?? 0) <= 0) return "unavailable" as const;
        if (state.provider === "claude" && !state.grantId) return "unavailable" as const;
        return yield* Effect.tryPromise({
          try: async (signal) => {
            const { post } = await this.#session(signal);
            return this.#consume(id, () =>
              state.provider === "codex"
                ? post(resetCreditsPath(id))
                : post(`/api/usage/${encodeURIComponent(id)}/claude-reset`, { grantId: state.grantId ?? "" }),
            );
          },
          catch: quotaReadFailed,
        });
      }),
    ),
  );

  readonly resetOptions = Effect.fn("NineRouterUsage.resetOptions")(() =>
    Effect.tryPromise({
      try: async (signal) => {
        const { get, connections, labels } = await this.#session(signal);
        const accounts = [];
        const codex = [...connections].filter(([, provider]) => provider === "codex");
        for (let index = 0; index < codex.length; index += 4) {
          const batch = await Promise.all(
            codex.slice(index, index + 4).map(async ([id]) => {
              const label = labels.get(id) ?? id;
              const option = await this.#resetOption(get, id);
              return { id, label, ...option };
            }),
          );
          accounts.push(...batch);
        }
        accounts.sort((left, right) => compareResetPriority(left, right) || left.id.localeCompare(right.id));
        return accounts;
      },
      catch: quotaReadFailed,
    }),
  );

  readonly redeem = Effect.fn("NineRouterUsage.redeem")((id: string) =>
    this.#redemption.withPermit(
      Effect.tryPromise({
        try: async (signal) => {
          if (Date.now() - (this.#attempts.get(id) ?? 0) < 60_000) return "checkBeforeRetry" as const;
          const { get, post, connections } = await this.#session(signal);
          if (connections.get(id) !== "codex") return "noLongerEligible" as const;
          const option = await this.#resetOption(get, id);
          if (!(option.blockedUntil > 0 && option.available && option.available > 0))
            return "noLongerEligible" as const;
          return this.#consume(id, () => post(resetCreditsPath(id)));
        },
        catch: quotaReadFailed,
      }),
    ),
  );

  async #consume(id: string, send: () => Promise<Response>) {
    const now = Date.now();
    for (const [account, attemptedAt] of this.#attempts) {
      if (now - attemptedAt >= 60_000) this.#attempts.delete(account);
    }
    this.#attempts.set(id, now);
    this.#gate.reset();
    this.#usage = undefined;
    try {
      const result = await readJson(await send());
      return result.reset === true || result.ok === true ? ("reset" as const) : ("checkBeforeRetry" as const);
    } catch {
      return "checkBeforeRetry" as const;
    } finally {
      this.#gate.reset();
      this.#usage = undefined;
    }
  }

  async #resetOption(get: (path: string) => Promise<Response>, id: string) {
    const now = Date.now() / 1000;
    const [usage, credits] = await Promise.all([
      get(`/api/usage/${encodeURIComponent(id)}`).then(readOptionalJson),
      get(resetCreditsPath(id)).then(readOptionalJson),
    ]);
    const reading = resetCardReading(usage ? usageGroups(usage) : [], credits, now);
    return {
      ...reading,
      blockedUntil: reading.blockedUntil ?? 0,
      expiresAt: reading.cards[0]?.expiresAt ?? null,
      cards: reading.cards.map((card) => ({
        ...card,
        remainingSeconds: card.expiresAt === null ? null : Math.max(0, Math.floor(card.expiresAt - now)),
      })),
    };
  }

  async #session(signal: AbortSignal) {
    const base = new URL(this.baseUrl);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    if (
      (base.protocol !== "https:" && !(base.protocol === "http:" && loopback)) ||
      base.username ||
      base.password ||
      base.pathname !== "/" ||
      base.search ||
      base.hash
    )
      throw new Error("Invalid 9Router quota origin.");

    const deadline = AbortSignal.any([signal, AbortSignal.timeout(20_000)]);
    const request = (
      path: string,
      headers: Record<string, string> = {},
      body?: Record<string, string>,
      method = "GET",
    ) =>
      fetch(new URL(path, base), {
        headers: { Accept: "application/json", ...headers },
        redirect: "error",
        signal: deadline,
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    const get = (path: string) => request(path, this.#cookie ? { Cookie: this.#cookie } : {});
    const connectionPath = (page: number) =>
      `/api/providers/client?provider=all&accountStatus=active&page=${page}&pageSize=100`;
    const first = await Effect.runPromise(
      this.#login.withPermit(
        Effect.tryPromise(async () => {
          const first = await get(connectionPath(1));
          if (first.status !== 401 || !this.passwordSource || Date.now() < this.#loginAfter) return first;
          await first.body?.cancel();
          this.#cookie = undefined;
          this.#loginAfter = Date.now() + 15 * 60_000;
          const password = (
            typeof this.passwordSource === "function"
              ? (this.passwordSource() ?? "")
              : await readFile(this.passwordSource, { encoding: "utf8", signal: deadline })
          ).trimEnd();
          if (!password) throw new Error("9Router quota password is missing.");
          const login = await request("/api/auth/login", { "Content-Type": "application/json" }, { password }, "POST");
          const cookie = login.headers.getSetCookie().find((value) => value.startsWith("auth_token="));
          const session = await readJson(login);
          if (!cookie || session.success !== true || session.mustChangePassword === true)
            throw new Error("9Router quota sign-in failed.");
          this.#cookie = cookie.split(";", 1)[0];
          this.#loginAfter = 0;
          return get(connectionPath(1));
        }),
      ),
      { signal: deadline },
    );

    const connections = new Map<string, AgentProviderId>();
    const labels = new Map<string, string>();
    for (let page = 1; page <= 5; page += 1) {
      const response = page === 1 ? first : await get(connectionPath(page));
      const body = await readJson(response);
      if (!Array.isArray(body.connections) || !isDynamicRecord(body.pagination))
        throw new Error("Invalid 9Router quota connections.");
      for (const connection of body.connections.filter(isDynamicRecord)) {
        if (connection.isActive === false) continue;
        const provider = typeof connection.provider === "string" ? providers.get(connection.provider) : undefined;
        const id = connection.id;
        if (provider && typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/u.test(id)) {
          connections.set(id, provider);
          const label = connection.displayName ?? connection.name;
          if (typeof label === "string" && /^[\p{L}\p{N} @._+-]{1,80}$/u.test(label)) labels.set(id, label);
        }
      }
      const totalPages = body.pagination.totalPages;
      if (typeof totalPages !== "number" || !Number.isSafeInteger(totalPages) || totalPages < 1 || totalPages > 5)
        throw new Error("Invalid 9Router quota pagination.");
      if (page >= totalPages) break;
    }

    const post = (path: string, body?: Record<string, string>) =>
      request(
        path,
        { ...(this.#cookie ? { Cookie: this.#cookie } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
        body,
        "POST",
      );
    return { get, post, connections, labels };
  }
}

function resetCreditsPath(id: string): string {
  return `/api/usage/${encodeURIComponent(id)}/codex-reset-credits`;
}

function timestamp(value: unknown): number | null {
  const milliseconds = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(milliseconds) ? Math.floor(milliseconds / 1000) : null;
}

function accountResetCards(
  provider: AgentProviderId,
  groups: RouterQuotaGroup[],
  usage: DynamicRecord,
  codexCredits: DynamicRecord | null,
): RouterResetCards | undefined {
  if (provider === "codex") return resetCardReading(groups, codexCredits);
  if (provider !== "claude" || !isDynamicRecord(usage.resetCredits)) return undefined;
  return resetCardReading(groups, claudeCredits(usage.resetCredits));
}

function claudeCredits({ availableCount, grants }: DynamicRecord): DynamicRecord {
  const credits = Array.isArray(grants)
    ? grants.filter(isDynamicRecord).flatMap((grant) => {
        const left = grant.resetsLeft;
        if (grant.paused === true || typeof left !== "number" || !(left > 0)) return [];
        const credit = { status: "available", grantedAt: grant.startsAt, expiresAt: grant.endsAt };
        return Array.from({ length: Math.min(Math.floor(left), 100) }, () => credit);
      })
    : [];
  return { availableCount, credits };
}

function resetCardReading(
  groups: RouterQuotaGroup[],
  credits: DynamicRecord | null,
  now = Date.now() / 1000,
): RouterResetCards {
  const blockedUntil = groups.reduce(
    (latest, { primary }) =>
      primary.usedPercent >= 100 && (primary.resetsAt ?? 0) > now ? Math.max(latest, primary.resetsAt ?? 0) : latest,
    0,
  );
  const count = credits?.availableCount;
  const cards = Array.isArray(credits?.credits)
    ? credits.credits
        .filter(isDynamicRecord)
        .flatMap((entry) => {
          if (entry.status !== "available") return [];
          const expiresAt = timestamp(entry.expiresAt);
          return expiresAt !== null && expiresAt <= now ? [] : [{ grantedAt: timestamp(entry.grantedAt), expiresAt }];
        })
        .sort((left, right) => (left.expiresAt ?? Infinity) - (right.expiresAt ?? Infinity))
        .slice(0, 100)
    : [];
  return {
    available: typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : null,
    cards,
    blockedUntil: blockedUntil || null,
    recommended: false,
  };
}

function eligibleReset(reading: RouterResetCards): boolean {
  return (reading.blockedUntil ?? 0) > Date.now() / 1000 && (reading.available ?? 0) > 0;
}

function compareResetPriority(
  left: Pick<RouterResetCards, "blockedUntil" | "cards">,
  right: Pick<RouterResetCards, "blockedUntil" | "cards">,
): number {
  return (
    (left.cards[0]?.expiresAt ?? Infinity) - (right.cards[0]?.expiresAt ?? Infinity) ||
    (right.blockedUntil ?? 0) - (left.blockedUntil ?? 0)
  );
}

async function readOptionalJson(response: Response): Promise<DynamicRecord | null> {
  if (response.ok) return readJson(response);
  await response.body?.cancel();
  return null;
}

async function readJson(response: Response): Promise<DynamicRecord> {
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("9Router quota request failed.");
  }
  const body = await response.json();
  if (!isDynamicRecord(body)) throw new Error("Invalid 9Router quota response.");
  return body;
}

type RouterQuotaGroup = AccountUsageGroup & { primary: AccountUsageWindow };

function usageGroups(body: DynamicRecord, prefix = "9Router"): RouterQuotaGroup[] {
  if (!isDynamicRecord(body.quotas)) return [];
  return Object.entries(body.quotas).flatMap(([key, quota]) => {
    if (!isDynamicRecord(quota) || quota.unlimited === true || !/^[\w ().-]{1,115}$/u.test(key)) return [];
    const used = quota.used;
    const total = quota.total;
    const remaining = quota.remainingPercentage;
    const usedPercent =
      typeof remaining === "number" && Number.isFinite(remaining)
        ? 100 - remaining
        : typeof used === "number" && typeof total === "number" && Number.isFinite(total) && total > 0
          ? (used / total) * 100
          : Number.NaN;
    if (!Number.isFinite(usedPercent)) return [];
    const resetMs = typeof quota.resetAt === "string" ? Date.parse(quota.resetAt) : Number.NaN;
    const primary: AccountUsageWindow = {
      usedPercent: Math.max(0, Math.min(100, usedPercent)),
      windowDurationMins:
        key === "session" || key === "session (5h)" ? 300 : key === "weekly" || key === "weekly (7d)" ? 10_080 : null,
      resetsAt: Number.isFinite(resetMs) ? Math.floor(resetMs / 1000) : null,
    };
    return [{ name: `${prefix} · ${key}`.slice(0, INPUT_LIMITS.identifier), models: [], primary, secondary: null }];
  });
}
