// Drives a hidden Chrome window. Shared by stills.mjs and loops.mjs.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const chrome = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));
const profile = mkdtempSync(path.join(tmpdir(), "stills-"));
const port = 9222 + Math.floor(Math.random() * 700);
const browser = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--no-first-run", "--ignore-gpu-blocklist", "about:blank"], { stdio: "ignore" });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let tab;
while (!tab) {
  await sleep(200);
  tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
}
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (socket.onopen = r));
const waiting = new Map();
socket.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); };
let id = 0;
export const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); socket.send(JSON.stringify({ id, method, params })); });
export const run = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;

/** Waits until the 3D scene is running, then puts one section in the middle of the screen. */
export async function showSection(section, middle) {
  for (let i = 0; i < 100 && !(await run(`document.querySelector("[data-mode]")?.dataset.mode === "live"`)); i++) await sleep(150);
  await run(`(() => {
    ${middle ? 'document.documentElement.dataset.still = "centre";' : ""}
    const box = document.querySelectorAll("[data-stop]")[${section}].getBoundingClientRect();
    if (${section}) window.scrollTo({ top: box.top + scrollY + Math.min(box.height, innerHeight) / 2 - innerHeight / 2, behavior: "instant" });
  })()`);
  await sleep(2600);
}

export async function close() {
  socket.close();
  browser.kill();
  await sleep(800);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Chrome may still hold a file */ }
  process.exit(0);
}
