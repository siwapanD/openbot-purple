import { writeFile } from "node:fs/promises";
import { app, BrowserWindow } from "electron";
import { allowPinchZoom, preventPinchZoom } from "../src/backend/pinch-zoom";

const reportPath = process.argv.find((argument) => argument.startsWith("--report="))?.slice("--report=".length);
if (!reportPath) throw new Error("The report path is missing.");
const report = reportPath;

const PAGE = `data:text/html,${encodeURIComponent(
  "<body style='margin:0;height:100vh'><script>window.pinchEvents=0;addEventListener('wheel',e=>{if(e.ctrlKey)window.pinchEvents++})</script></body>",
)}`;

async function pinch(window: BrowserWindow): Promise<{ scale: number; pinchEvents: number }> {
  await window.webContents.debugger.sendCommand("Input.synthesizePinchGesture", {
    x: 200,
    y: 200,
    scaleFactor: 3,
    gestureSourceType: "mouse",
  });
  return window.webContents.executeJavaScript(
    "new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r({scale:visualViewport.scale,pinchEvents:window.pinchEvents}))))",
  );
}

async function measure(setUp: (window: BrowserWindow) => void) {
  const window = new BrowserWindow({ width: 600, height: 500, show: false });
  setUp(window);
  await window.loadURL(PAGE);
  window.showInactive();
  window.webContents.debugger.attach("1.3");
  const first = await pinch(window);
  window.webContents.debugger.detach();
  await window.loadURL(PAGE);
  window.webContents.debugger.attach("1.3");
  const afterReload = await pinch(window);
  window.destroy();
  return { first, afterReload };
}

app.on("window-all-closed", () => undefined);
app
  .whenReady()
  .then(async () => {
    const appWindow = await measure((window) => preventPinchZoom(window.webContents));
    const browserTab = await measure((window) => allowPinchZoom(window.webContents));
    await writeFile(report, `${JSON.stringify({ appWindow, browserTab }, null, 2)}\n`);
    app.exit(0);
  })
  .catch((error: unknown) => {
    process.stderr.write(`${String(error)}\n`);
    app.exit(1);
  });
