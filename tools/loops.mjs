// Records the 3D scene into the short videos in public/loops. Browsers that cannot draw 3D play these instead.
// Needs ffmpeg. With the built site running:  node tools/loops.mjs http://localhost:3000 [name ...]
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { close, run, send, showSection } from "./chrome.mjs";

const [BASE = "http://localhost:3000", ...only] = process.argv.slice(2);
const FPS = 30;
const LOOP = 8; // seconds, plus one that is blended into the start so the join does not show
const CLIPS = {
  // section, width, height, subject in the middle, sample question to ask
  "hero-wide": [0, 1280, 720, false],
  "hero-tall": [0, 540, 1168, false],
  receipts: [1, 1280, 560, true],
  ask: [2, 1280, 720, true],
  redletter: [3, 1280, 560, true],
  lakehouse: [4, 1280, 560, true],
  orders: [5, 1280, 560, true],
  clearwave: [6, 1280, 560, true],
  "question-0": [2, 1280, 720, true, 0],
  "question-1": [2, 1280, 720, true, 1],
  "question-2": [2, 1280, 720, true, 2],
};
const RUN = 10.5; // seconds: a question takes 9, then the camera settles on the page

mkdirSync("public/loops", { recursive: true });

// Lets the recorder hold the page's clock and move it on one frame at a time.
await send("Page.enable");
await send("Page.addScriptToEvaluateOnNewDocument", { source: `(() => {
  const now = performance.now.bind(performance), date = Date.now.bind(Date), raf = window.requestAnimationFrame.bind(window), cancel = window.cancelAnimationFrame.bind(window);
  let held = null, base = 0, id = 1e9, queue = new Map();
  performance.now = () => held ?? now();
  Date.now = () => held === null ? date() : Math.round(base + held);
  window.requestAnimationFrame = (f) => {
    const mine = ++id;
    queue.set(mine, f);
    if (held === null) raf((t) => { if (held === null && queue.delete(mine)) f(t); });
    return mine;
  };
  window.cancelAnimationFrame = (n) => { if (!queue.delete(n)) cancel(n); };
  window.__hold = () => { held = now(); base = date() - held; };
  window.__frame = async (steps) => {
    let picture;
    for (let i = 0; i < steps; i++) {
      held += 1000 / 60;
      const due = [...queue.values()];
      queue.clear();
      for (const f of due) f(held);
      if (i === steps - 1) picture = document.querySelector("canvas").toDataURL("image/jpeg", 0.96).slice(23);
      await new Promise((r) => setTimeout(r));
    }
    return picture;
  };
})()` });

for (const [name, [section, width, height, middle, question]] of Object.entries(CLIPS)) {
  if (only.length && !only.includes(name)) continue;
  const asking = question !== undefined;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${BASE}/` });
  await showSection(section, middle);
  await run("__hold()");
  if (asking) await run(`document.querySelectorAll('[aria-label="Sample questions"] button')[${question}].click()`);

  const colour = "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p";
  const seam = `split[a][b];[a]trim=1:${LOOP + 1},setpts=PTS-STARTPTS[x];[b]trim=0:1,setpts=PTS-STARTPTS[y];[x][y]xfade=duration=1:offset=${LOOP - 1}`;
  const encoder = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-",
    "-filter_complex", asking ? colour : `${seam},${colour}`, "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-threads", "4",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", `public/loops/${name}.mp4`],
    { stdio: ["pipe", "inherit", "inherit"] });
  const finished = new Promise((r) => encoder.on("close", r));
  const frames = Math.round((asking ? RUN : LOOP + 1) * FPS);
  for (let i = 0; i < frames; i++) {
    const picture = Buffer.from(await run("__frame(2)"), "base64");
    if (!encoder.stdin.write(picture)) await new Promise((r) => encoder.stdin.once("drain", r));
  }
  encoder.stdin.end();
  const code = await finished;
  console.log(code ? `${name} FAILED` : name);
}
await close();
