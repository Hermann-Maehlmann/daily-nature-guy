// Kartenformat-Renderer (2D-Canvas, 1080x1920, 30 fps). Liest <ordner>/scene.js, timing.json, region.json.
//   NODE_PATH=$(npm root -g) node geschichte/karten/render.js <ordner> vorschau 0,0.5,3.2,...   -> <ordner>/pv/f<t>.jpg
//   NODE_PATH=$(npm root -g) node geschichte/karten/render.js <ordner> video <ordner>/stumm-v.mp4   (~3 min für 100 s)
const { chromium } = require("playwright"); const fs = require("fs"), cp = require("child_process"), path = require("path");
const [dir, mode, arg] = process.argv.slice(2); const F = path.join(__dirname, "fonts");
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  p.on("pageerror", (e) => console.error("[pageerror]", String(e).slice(0, 300)));
  const font = (n) => "data:font/woff2;base64," + fs.readFileSync(path.join(F, n)).toString("base64");
  await p.setContent(`<html><body style="margin:0"><style>@font-face{font-family:Cinzel;font-weight:900;src:url(${font("cinzel-latin-900-normal.woff2")})}@font-face{font-family:Cinzel;font-weight:700;src:url(${font("cinzel-latin-700-normal.woff2")})}@font-face{font-family:Montserrat;font-weight:800;src:url(${font("montserrat-latin-800-normal.woff2")})}@font-face{font-family:Montserrat;font-weight:900;src:url(${font("montserrat-latin-900-normal.woff2")})}</style><canvas id=c width=1080 height=1920></canvas></body></html>`);
  await p.evaluate(async () => { for (const f of ["900 40px Cinzel", "700 40px Cinzel", "800 40px Montserrat", "900 40px Montserrat"]) await document.fonts.load(f); });
  await p.evaluate(([r, t]) => { window.REGION = r; window.TIMING = t; }, [JSON.parse(fs.readFileSync(path.join(dir, "region.json"))), JSON.parse(fs.readFileSync(path.join(dir, "timing.json")))]);
  // Look v2: echtes Relief (relief.py) + Baukasten kit2.js (Figuren, Schiffe, 3D-Labyrinth, Licht)
  if (fs.existsSync(path.join(dir, "relief.jpg"))) await p.evaluate(async ([u, m]) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); window.RELIEF = { img: c, bbox: m.bbox }; },
    ["data:image/jpeg;base64," + fs.readFileSync(path.join(dir, "relief.jpg")).toString("base64"), JSON.parse(fs.readFileSync(path.join(dir, "relief.json")))]);
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "kit2.js"), "utf8") });
  await p.addScriptTag({ content: fs.readFileSync(path.join(dir, "scene.js"), "utf8") });
  const grab = async (t) => Buffer.from((await p.evaluate((t) => { __S.frame(t); return __S.cv.toDataURL("image/jpeg", .9); }, t)).split(",")[1], "base64");
  if (mode === "vorschau") { fs.mkdirSync(path.join(dir, "pv"), { recursive: true }); for (const t of arg.split(",").map(Number)) fs.writeFileSync(path.join(dir, "pv", `f${t.toFixed(2)}.jpg`), await grab(t)); console.log("vorschau ok"); }
  else { const dur = await p.evaluate(() => __S.dur); const n0 = Math.ceil(dur * 30), [a, z] = (process.argv[5] || "0,1").split(",").map(Number), i0 = Math.round(n0 * a), n = Math.round(n0 * z); // optional Anteil "0,0.25" fuer paralleles Rendern
    const ff = cp.spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", arg], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = i0; i < n; i++) { const buf = await grab(i / 30); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r)); if (i % 600 === 0) console.log("Bild", i, "/", n); }
    ff.stdin.end(); await new Promise((r) => ff.on("close", r)); console.log("fertig", dur.toFixed(1), "s"); }
  await b.close();
})();
