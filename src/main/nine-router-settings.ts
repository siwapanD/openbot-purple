import {
  NINE_ROUTER_LIMITS,
  type NineRouterSettings,
  type NineRouterTestResult,
  type SaveNineRouterInput,
  type TestNineRouterInput,
} from "@openbot/contracts/ipc";
import { isDynamicRecord, isString } from "@openbot/contracts/runtime-values";
import { Effect, Schema } from "effect";
import { NineRouterUsage } from "../backend/agent/nine-router-usage";
import { PreferenceStore } from "./preference-file";
import type { SecretStorageCipher } from "./secret-storage-cipher";

export const NINE_ROUTER_PREFERENCE_FILE = "nine-router.json";

class NineRouterSettingsInvalid extends Schema.TaggedError<NineRouterSettingsInvalid>()("NineRouterSettingsInvalid", {
  cause: Schema.Defect(),
}) {}

interface StoredNineRouter {
  url: string;
  password: string | null;
}

export type NineRouterSource = {
  url: string;
  password: string | (() => string | undefined) | undefined;
} | null;

const LOOPBACK_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

function parseNineRouterOrigin(value: string): string | null {
  let base: URL;
  try {
    base = new URL(value.trim());
  } catch {
    return null;
  }
  const loopback = LOOPBACK_HOSTS.includes(base.hostname);
  if (
    (base.protocol !== "https:" && !(base.protocol === "http:" && loopback)) ||
    base.username ||
    base.password ||
    base.pathname !== "/" ||
    base.search ||
    base.hash
  )
    return null;
  return base.origin;
}

function decodeStored(parsed: unknown): StoredNineRouter | null {
  if (!isDynamicRecord(parsed) || !isString(parsed.url)) return null;
  return { url: parsed.url, password: isString(parsed.password) ? parsed.password : null };
}

async function readModelIds(origin: string): Promise<string[]> {
  const response = await fetch(new URL("/v1/models", origin), {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    return [];
  }
  const body = await response.json();
  if (!isDynamicRecord(body) || !Array.isArray(body.data)) return [];
  return body.data
    .flatMap((item) => (isDynamicRecord(item) && isString(item.id) ? [item.id] : []))
    .filter((id) => id.length > 0 && id.length <= NINE_ROUTER_LIMITS.modelId)
    .slice(0, NINE_ROUTER_LIMITS.models);
}

export class NineRouterSettingsService {
  readonly #store: PreferenceStore<StoredNineRouter>;
  readonly #cipher: SecretStorageCipher;
  readonly #apply: (source: NineRouterSource) => void;

  constructor(options: {
    path: string;
    cipher: SecretStorageCipher;
    apply: (source: NineRouterSource) => void;
  }) {
    this.#cipher = options.cipher;
    this.#apply = options.apply;
    this.#store = new PreferenceStore<StoredNineRouter>({
      path: options.path,
      defaultValue: { url: "", password: null },
      decode: decodeStored,
    });
  }

  readonly load = () => this.#store.load().pipe(Effect.tap(() => Effect.sync(() => this.#applyCurrent())));

  get(): NineRouterSettings {
    const stored = this.#store.get();
    return { url: stored.url, hasPassword: stored.password !== null };
  }

  readonly save = Effect.fn("NineRouterSettings.save")((input: SaveNineRouterInput) =>
    Effect.gen({ self: this }, function* () {
      const trimmed = input.url.trim();
      const origin = trimmed === "" ? "" : parseNineRouterOrigin(trimmed);
      if (origin === null)
        return yield* new NineRouterSettingsInvalid({ cause: new Error("Invalid 9Router address.") });
      const current = this.#store.get();
      let password = current.password;
      if (origin === "") password = null;
      else if (input.password !== undefined)
        password = input.password === "" ? null : this.#cipher.encrypt(input.password).toString("base64");
      yield* this.#store.set({ url: origin, password });
      this.#applyCurrent();
      return this.get();
    }),
  );

  async test(input: TestNineRouterInput): Promise<NineRouterTestResult> {
    const origin = parseNineRouterOrigin(input.url);
    if (origin === null) return { status: "invalidUrl", models: [] };
    const password = input.password ?? this.#password();
    const models = await readModelIds(origin).catch(() => null);
    const usage = new NineRouterUsage(origin, password === undefined ? undefined : () => password);
    const quotaOk = await Effect.runPromise(usage.verify()).then(
      () => true,
      () => false,
    );
    if (quotaOk) return { status: "ok", models: models ?? [] };
    return { status: models === null ? "unreachable" : "signInFailed", models: models ?? [] };
  }

  #password(): string | undefined {
    const stored = this.#store.get().password;
    if (stored === null) return undefined;
    try {
      return this.#cipher.decrypt(Buffer.from(stored, "base64"));
    } catch {
      return undefined;
    }
  }

  #applyCurrent(): void {
    const { url } = this.#store.get();
    if (url !== "") {
      this.#apply({ url, password: () => this.#password() });
      return;
    }
    const environmentUrl = process.env.OPENBOT_9ROUTER_URL;
    this.#apply(environmentUrl ? { url: environmentUrl, password: process.env.OPENBOT_9ROUTER_PASSWORD_FILE } : null);
  }
}
