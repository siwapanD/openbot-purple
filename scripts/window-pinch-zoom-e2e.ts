import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildDesktopProbe, electronPath } from "./desktop-probe";
import { withoutElectronRuntimeFlags } from "./electron-spawn-env";

const output = join(import.meta.dirname, "..", ".openbot-build", "window-pinch-zoom-e2e");
const report = join(output, "report.json");
const workspace = await mkdtemp(join(tmpdir(), "openbot-pinch-zoom-"));
try {
  await mkdir(output, { recursive: true });
  await rm(report, { force: true });
  const bundle = join(workspace, "probe.mjs");
  buildDesktopProbe("window-pinch-zoom", bundle);
  const run = spawnSync(electronPath(), [bundle, `--user-data-dir=${workspace}`, `--report=${report}`], {
    encoding: "utf8",
    env: withoutElectronRuntimeFlags(process.env),
    timeout: 60_000,
  });
  assert.equal(run.status, 0, `Electron failed: ${run.stderr}`);
  const { appWindow, browserTab } = JSON.parse(await readFile(report, "utf8"));
  for (const result of [appWindow.first, appWindow.afterReload]) {
    assert.equal(result.scale, 1, "A pinch must not enlarge an app window.");
    assert.ok(result.pinchEvents > 0, "Canvases and the image viewer must still receive the pinch.");
  }
  for (const result of [browserTab.first, browserTab.afterReload]) {
    assert.ok(result.scale > 1.5, "A pinch must still enlarge a browser tab.");
  }
  process.stdout.write(`Window pinch zoom E2E passed: ${report}\n`);
} finally {
  await rm(workspace, { recursive: true, force: true });
}
