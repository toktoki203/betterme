// Render loop.mp4 (1080x1350, 30fps, 4s), poster.webp (1080x1350), plate.webp (1800x1200),
// and media/manifest.json for pilot or specified BetterMe Rig exercises.
// Usage: PW=/path/to/playwright-core node scripts/render-media.cjs [id1,id2,...]
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");
const RIG = require("../src/rig.js");
const { chromium } = require(
  process.env.PW ||
    "/opt/pyenv/versions/3.12.16/lib/python3.12/site-packages/playwright/driver/package",
);

const PILOTS = [
  "squat",
  "pushup",
  "incline_press",
  "lateral",
  "db_press",
  "pulldown",
  "cable_row",
  "db_rdl",
  "hip_thrust",
  "plank",
];

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function runFfmpeg(args, inputBufs = null) {
  return new Promise((resolve, reject) => {
    const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", ...args], {
      stdio: [inputBufs ? "pipe" : "ignore", "inherit", "pipe"],
    });
    let err = "";
    ff.stderr.on("data", (d) => (err += d.toString()));
    ff.on("error", reject);
    ff.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${err}`));
    });
    if (inputBufs) {
      (async () => {
        for (const buf of inputBufs) {
          if (!ff.stdin.write(buf)) {
            await new Promise((r) => ff.stdin.once("drain", r));
          }
        }
        ff.stdin.end();
      })().catch(reject);
    }
  });
}

async function pngToWebp(pngBuf, outPath, quality = 88) {
  return new Promise((resolve, reject) => {
    const ff = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-i",
        "-",
        "-c:v",
        "libwebp",
        "-quality",
        String(quality),
        outPath,
      ],
      { stdio: ["pipe", "inherit", "pipe"] },
    );
    let err = "";
    ff.stderr.on("data", (d) => (err += d.toString()));
    ff.on("error", reject);
    ff.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg webp exited ${code}: ${err}`));
    });
    ff.stdin.end(pngBuf);
  });
}

(async () => {
  const ids = process.argv[2] ? process.argv[2].split(",") : PILOTS;
  const actor = "m";
  const fps = 30;
  const totalFrames = RIG.DUR * fps; // 120 frames for 4.0s
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  const page45 = await browser.newPage({
    viewport: { width: 1080, height: 1350 },
    deviceScaleFactor: 1,
  });
  const pagePlate = await browser.newPage({
    viewport: { width: 1800, height: 1200 },
    deviceScaleFactor: 1,
  });

  const manifestPath = path.join(__dirname, "..", "media", "manifest.json");
  let manifest = { version: "v1", assets: {} };
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch {}
  }
  manifest.assets ??= {};

  try {
    for (const id of ids) {
      if (!RIG.has(id)) {
        console.warn("Skipping unknown rig id:", id);
        continue;
      }
      const dir = path.join(__dirname, "..", "media", id, "v1", actor);
      fs.mkdirSync(dir, { recursive: true });

      // 1. Render plate.webp (1800x1200: two 900x1200 side-by-side panels, t=0 and t=1.5)
      const svgA = RIG.render(id, 0, { width: 900, height: 1200 });
      const svgB = RIG.render(id, 1.5, { width: 900, height: 1200 });
      await pagePlate.setContent(
        `<!doctype html><html><body style="margin:0;width:1800px;height:1200px;background:#eceef1;display:flex;overflow:hidden">` +
          `<div style="width:900px;height:1200px;display:flex;align-items:center;justify-content:center;border-right:2px solid #dfe2e8">${svgA}</div>` +
          `<div style="width:900px;height:1200px;display:flex;align-items:center;justify-content:center">${svgB}</div>` +
          `</body></html>`,
      );
      const platePng = await pagePlate.screenshot({ type: "png" });
      const platePath = path.join(dir, "plate.webp");
      await pngToWebp(platePng, platePath, 88);

      // 2. Render poster.webp (1080x1350 at t=1.5s target pose)
      await page45.setContent(
        `<!doctype html><html><body style="margin:0;width:1080px;height:1350px;background:#eceef1;overflow:hidden"><div id="stage"></div></body></html>`,
      );
      await page45.evaluate((svg) => {
        document.getElementById("stage").innerHTML = svg;
      }, RIG.render(id, 1.5, { width: 1080, height: 1350 }));
      const posterPng = await page45.screenshot({ type: "png" });
      const posterPath = path.join(dir, "poster.webp");
      await pngToWebp(posterPng, posterPath, 88);

      // 3. Render loop.mp4 (1080x1350, 30fps, 4s silent loop)
      const loopPath = path.join(dir, "loop.mp4");
      await new Promise(async (resolve, reject) => {
        const ff = spawn(
          "ffmpeg",
          [
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-vcodec",
            "png",
            "-r",
            String(fps),
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "24",
            "-preset",
            "superfast",
            "-movflags",
            "+faststart",
            loopPath,
          ],
          { stdio: ["pipe", "inherit", "pipe"] },
        );
        let err = "";
        ff.stderr.on("data", (d) => (err += d.toString()));
        ff.on("error", reject);
        ff.on("close", (code) => {
          if (code === 0) resolve();
          else reject(new Error(`ffmpeg mp4 exited ${code} for ${id}: ${err}`));
        });
        try {
          for (let f = 0; f < totalFrames; f++) {
            const t = (f / totalFrames) * RIG.DUR;
            const svg = RIG.render(id, t, { width: 1080, height: 1350 });
            await page45.evaluate((s) => {
              document.getElementById("stage").innerHTML = s;
            }, svg);
            const buf = await page45.screenshot({ type: "png" });
            if (!ff.stdin.write(buf)) {
              await new Promise((r) => ff.stdin.once("drain", r));
            }
          }
          ff.stdin.end();
        } catch (e) {
          ff.kill();
          reject(e);
        }
      });

      const relBase = `media/${id}/v1/${actor}`;
      manifest.assets[id] = {
        id,
        version: "v1",
        actor,
        review_status: "draft",
        reviewer: null,
        reviewedAt: null,
        source: "BetterMe Rig v1",
        license_status: "original_first_party",
        createdAt: new Date().toISOString(),
        files: {
          loop: `${relBase}/loop.mp4`,
          poster: `${relBase}/poster.webp`,
          plate: `${relBase}/plate.webp`,
        },
        sha256: {
          loop: sha256(loopPath),
          poster: sha256(posterPath),
          plate: sha256(platePath),
        },
        bytes: {
          loop: fs.statSync(loopPath).size,
          poster: fs.statSync(posterPath).size,
          plate: fs.statSync(platePath).size,
        },
      };
      console.log(
        `Rendered ${id}: loop=${manifest.assets[id].bytes.loop}B, poster=${manifest.assets[id].bytes.poster}B, plate=${manifest.assets[id].bytes.plate}B`,
      );
    }
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log("Wrote manifest:", manifestPath);
  } finally {
    await browser.close();
  }
})();
