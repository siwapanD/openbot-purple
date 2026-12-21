import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { HostAnalyticsInput } from "@openbot/contracts/ipc";
import { usageSavings } from "../packages/ui/src/features/usage/usage-savings";
import { runCauseEffect } from "../src/backend/effect-boundary";
import { OpenBotDatabase } from "../src/backend/openbot-database";

const OUT = resolve(import.meta.dirname, "../.openbot-build/nine-router-usage-savings-e2e");
const DAY_MS = 86_400_000;
const OPENCODE_BASIS = "OpenCode session cost report; API-equivalent rates, not subscription charges";

function day(offset: number): string {
  return new Date(Date.now() + offset * DAY_MS).toISOString().slice(0, 10);
}

function at(offset: number): string {
  return `${day(offset)}T12:00:00.000Z`;
}

const records: Array<[provider: string, model: string, offset: number, cost: number | null, basis: string | null]> = [
  ["opencode", "ai/cc/claude-sonnet-5-5", -3, 0, OPENCODE_BASIS],
  ["opencode", "ai/cc/claude-sonnet-5-5", -2, 0, OPENCODE_BASIS],
  ["opencode", "ai/cx/gpt-6.2-sol", -2, 0, OPENCODE_BASIS],
  ["opencode", "ai/bq/qwen4-35b-a3b", -1, 0, OPENCODE_BASIS],
  ["claude", "claude-sonnet-5-5", -1, null, null],
];

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const root = await mkdtemp(join(tmpdir(), "openbot-nine-router-usage-"));
  const database = new OpenBotDatabase(join(root, "profile"));
  try {
    await runCauseEffect(database.initialize());
    const insert = database.connection.prepare(
      "INSERT INTO agent_usage_records VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    const tokens = JSON.stringify({ uncachedInput: 120_000, cachedInput: 1_000_000, cacheCreation: 0, output: 8_000 });
    for (const [index, [provider, model, offset, cost, basis]] of records.entries())
      insert.run(
        "agent-1",
        `r-${index}`,
        "s-1",
        `t-${index}`,
        provider,
        model,
        at(offset),
        tokens,
        cost,
        basis,
        at(offset),
      );

    const input: HostAnalyticsInput = { startDate: day(-29), endDate: day(0), timeZone: "UTC" };
    const result = database.usage.readHost(input);

    const routedModels = result.models.filter((model) => model.provider === "opencode");
    const priced = routedModels.filter((model) => (model.estimatedCostUsd ?? 0) > 0).map((model) => model.model);
    assert.deepEqual(priced.sort(), ["ai/cc/claude-sonnet-5-5", "ai/cx/gpt-6.2-sol"]);

    const cellProviders = [...new Set(result.providerDaily.map((cell) => cell.provider))].sort();
    assert.deepEqual(cellProviders, ["claude", "codex", "opencode"]);
    const claudeDays = result.providerDaily.filter((cell) => cell.provider === "claude").map((cell) => cell.date);
    assert.deepEqual(claudeDays, [day(-3), day(-2), day(-1)]);

    const savings = usageSavings(result, { claude: "claude-max-5x", codex: "chatgpt-plus" });
    const claude = savings.rows.find((row) => row.provider === "claude");
    const codex = savings.rows.find((row) => row.provider === "codex");
    assert.ok(claude && codex, "9Router Claude and GPT usage counts under the Claude and ChatGPT plans");
    const claudeApi = result.models
      .filter((model) => model.model.endsWith("claude-sonnet-5-5"))
      .reduce((sum, model) => sum + (model.estimatedCostUsd ?? 0), 0);
    assert.ok(Math.abs(claude.apiUsd - claudeApi) < 1e-9, "the Claude plan counts the direct and the 9Router usage");
    assert.deepEqual(savings.rows.map((row) => row.provider).sort(), ["claude", "codex"]);

    const report = {
      passed: true,
      providerDaily: result.providerDaily,
      savings: savings.rows.map(({ provider, planId, apiUsd, paidUsd }) => ({ provider, planId, apiUsd, paidUsd })),
    };
    writeFileSync(join(OUT, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
    process.stdout.write(`9Router usage savings e2e passed. Report: ${join(OUT, "report.json")}\n`);
  } finally {
    database.close();
    await rm(root, { recursive: true, force: true });
  }
}

await main();
