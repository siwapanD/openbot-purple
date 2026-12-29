import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, chromium } from "playwright-core";

const root = join(import.meta.dirname, "..");
const output = join(root, ".openbot-build", "pinch-zoom-guard-e2e");
const bundle = spawnSync(
  process.execPath,
  ["build", join(root, "src/renderer/src/pinch-zoom-guard.ts"), "--target=browser", "--format=esm"],
  { encoding: "utf8" },
);
assert.equal(bundle.status, 0, bundle.stderr);
const guardModule = `data:text/javascript,${encodeURIComponent(bundle.stdout)}`;

async function measure(browser: Browser, guarded: boolean) {
  const page = await browser.newPage();
  await page.setContent(
    "<body style='margin:0;height:100vh'><div id='canvas' style='width:100px;height:100px'></div></body>",
  );
  await page.evaluate(
    "window.canvasPinches=0;document.getElementById('canvas').addEventListener('wheel',e=>{if(e.ctrlKey){window.canvasPinches++;e.preventDefault()}},{passive:false})",
  );
  if (guarded) await page.evaluate(`import(${JSON.stringify(guardModule)}).then((m) => m.installPinchZoomGuard())`);
  const client = await page.context().newCDPSession(page);
  const pinch = (x: number, y: number) =>
    client.send("Input.synthesizePinchGesture", { x, y, scaleFactor: 3, gestureSourceType: "mouse" });
  await pinch(50, 50);
  const canvasPinches = Number(await page.evaluate("window.canvasPinches"));
  await pinch(400, 300);
  return { canvasPinches, scale: Number(await page.evaluate("visualViewport.scale")) };
}

const browser = await chromium.launch({ headless: true });
try {
  const [unguarded, guarded] = await Promise.all([measure(browser, false), measure(browser, true)]);
  assert.ok(unguarded.scale > 2, "The browser must zoom without the guard.");
  assert.equal(guarded.scale, 1, "A pinch must not enlarge the page.");
  assert.ok(guarded.canvasPinches > 0, "A canvas must still receive the pinch.");
  await mkdir(output, { recursive: true });
  await writeFile(join(output, "report.json"), `${JSON.stringify({ unguarded, guarded }, null, 2)}\n`);
  process.stdout.write(`Pinch zoom guard E2E passed: ${join(output, "report.json")}\n`);
} finally {
  await browser.close();
}
