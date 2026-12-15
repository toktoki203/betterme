// Render loop.mp4 (1080x1350, 30fps, 4s), poster.webp (1080x1350), plate.webp (1800x1200),
// unilateral -left/-right variants, and media/manifest.json for all 54 BetterMe Rig exercises.
// Usage: node scripts/render-media.cjs [--force] [id1,id2,...]
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");
const RIG = require("../src/rig.js");
const LIB = require("../src/library.js");
const { chromium } = require(
  process.env.PW ||
    "/opt/pyenv/versions/3.12.16/lib/python3.12/site-packages/playwright/driver/package",
);

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const idArg = args.find((a) => !a.startsWith("-"));
const IDS = idArg ? idArg.split(",") : LIB.EXERCISES.map((e) => e.id);
const CONCURRENCY = 4;

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

async function bufToWebp(imgBuf, codec, outPath, quality = 86) {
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
        codec,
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
    ff.stdin.end(imgBuf);
  });
}

async function renderLoop(page, id, mirror, outPath, fps, totalFrames) {
  await page.setContent(
    `<!doctype html><html><body style="margin:0;width:1080px;height:1350px;background:#eceef1;overflow:hidden"><div id="stage"></div></body></html>`,
  );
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
        "mjpeg",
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
        "25",
        "-preset",
        "superfast",
        "-movflags",
        "+faststart",
        outPath,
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
        const svg = RIG.render(id, t, { width: 1080, height: 1350, mirror });
        await page.evaluate((s) => {
          document.getElementById("stage").innerHTML = s;
        }, svg);
        const buf = await page.screenshot({ type: "jpeg", quality: 92 });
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
}

async function renderExercise(page45, pagePlate, exObj, actor = "m") {
  const id = exObj.id;
  const fps = 30;
  const totalFrames = RIG.DUR * fps;
  const dir = path.join(__dirname, "..", "media", id, "v1", actor);
  fs.mkdirSync(dir, { recursive: true });

  const platePath = path.join(dir, "plate.webp");
  const posterPath = path.join(dir, "poster.webp");
  const loopPath = path.join(dir, "loop.mp4");

  if (
    FORCE ||
    !fs.existsSync(platePath) ||
    !fs.existsSync(posterPath) ||
    !fs.existsSync(loopPath)
  ) {
    // 1. plate.webp (1800x1200)
    const svgA = RIG.render(id, 0, { width: 900, height: 1200 });
    const svgB = RIG.render(id, 1.5, { width: 900, height: 1200 });
    await pagePlate.setContent(
      `<!doctype html><html><body style="margin:0;width:1800px;height:1200px;background:#eceef1;display:flex;overflow:hidden">` +
        `<div style="width:900px;height:1200px;display:flex;align-items:center;justify-content:center;border-right:2px solid #dfe2e8">${svgA}</div>` +
        `<div style="width:900px;height:1200px;display:flex;align-items:center;justify-content:center">${svgB}</div>` +
        `</body></html>`,
    );
    const plateBuf = await pagePlate.screenshot({ type: "jpeg", quality: 92 });
    await bufToWebp(plateBuf, "mjpeg", platePath, 86);

    // 2. poster.webp (1080x1350)
    await page45.setContent(
      `<!doctype html><html><body style="margin:0;width:1080px;height:1350px;background:#eceef1;overflow:hidden"><div id="stage"></div></body></html>`,
    );
    await page45.evaluate((svg) => {
      document.getElementById("stage").innerHTML = svg;
    }, RIG.render(id, 1.5, { width: 1080, height: 1350 }));
    const posterBuf = await page45.screenshot({ type: "jpeg", quality: 92 });
    await bufToWebp(posterBuf, "mjpeg", posterPath, 86);

    // 3. loop.mp4 (1080x1350, 30fps, 4s)
    await renderLoop(page45, id, false, loopPath, fps, totalFrames);
  }

  const relBase = `media/${id}/v1/${actor}`;
  const files = {
    loop: `${relBase}/loop.mp4`,
    poster: `${relBase}/poster.webp`,
    plate: `${relBase}/plate.webp`,
  };
  const hashes = {
    loop: sha256(loopPath),
    poster: sha256(posterPath),
    plate: sha256(platePath),
  };
  const bytes = {
    loop: fs.statSync(loopPath).size,
    poster: fs.statSync(posterPath).size,
    plate: fs.statSync(platePath).size,
  };

  if (exObj.per_side) {
    const posterL = path.join(dir, "poster-left.webp");
    const loopL = path.join(dir, "loop-left.mp4");
    const posterR = path.join(dir, "poster-right.webp");
    const loopR = path.join(dir, "loop-right.mp4");
    if (FORCE || !fs.existsSync(posterL)) fs.copyFileSync(posterPath, posterL);
    if (FORCE || !fs.existsSync(loopL)) fs.copyFileSync(loopPath, loopL);
    if (FORCE || !fs.existsSync(posterR) || !fs.existsSync(loopR)) {
      await page45.setContent(
        `<!doctype html><html><body style="margin:0;width:1080px;height:1350px;background:#eceef1;overflow:hidden"><div id="stage"></div></body></html>`,
      );
      await page45.evaluate((svg) => {
        document.getElementById("stage").innerHTML = svg;
      }, RIG.render(id, 1.5, { width: 1080, height: 1350, mirror: true }));
      const pRBuf = await page45.screenshot({ type: "jpeg", quality: 92 });
      await bufToWebp(pRBuf, "mjpeg", posterR, 86);
      await renderLoop(page45, id, true, loopR, fps, totalFrames);
    }
    files.loop_left = `${relBase}/loop-left.mp4`;
    files.loop_right = `${relBase}/loop-right.mp4`;
    files.poster_left = `${relBase}/poster-left.webp`;
    files.poster_right = `${relBase}/poster-right.webp`;
    hashes.loop_right = sha256(loopR);
    bytes.loop_right = fs.statSync(loopR).size;
  }

  console.log(`Done ${id}${exObj.per_side ? " (+L/R)" : ""}: loop=${bytes.loop}B`);
  return {
    id,
    version: "v1",
    actor,
    per_side: !!exObj.per_side,
    review_status: "draft",
    reviewer: null,
    reviewedAt: null,
    source: "BetterMe Rig v1",
    license_status: "original_first_party",
    createdAt: new Date().toISOString(),
    files,
    sha256: hashes,
    bytes,
  };
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  const manifestPath = path.join(__dirname, "..", "media", "manifest.json");
  let manifest = { version: "v1", assets: {} };
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch {}
  }
  manifest.assets ??= {};

  const queue = IDS.map((id) => LIB.BY_ID[id]).filter((e) => e && RIG.has(e.id));
  let idx = 0;

  try {
    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
      const page45 = await browser.newPage({
        viewport: { width: 1080, height: 1350 },
        deviceScaleFactor: 1,
      });
      const pagePlate = await browser.newPage({
        viewport: { width: 1800, height: 1200 },
        deviceScaleFactor: 1,
      });
      try {
        while (idx < queue.length) {
          const exObj = queue[idx++];
          manifest.assets[exObj.id] = await renderExercise(page45, pagePlate, exObj);
        }
      } finally {
        await page45.close();
        await pagePlate.close();
      }
    });
    await Promise.all(workers);
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log("Wrote manifest:", Object.keys(manifest.assets).length, "exercises");
  } finally {
    await browser.close();
  }
})();
