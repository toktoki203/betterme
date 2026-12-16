"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".cjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".ico": "image/x-icon",
};

function loadPlaywright() {
  const candidates = [];
  if (process.env.PW) candidates.push(process.env.PW);
  candidates.push(
    "playwright",
    "playwright-core",
    "/home/antigravity/tools/node_modules/playwright-core",
  );
  let lastErr = null;
  for (const mod of candidates) {
    try {
      return require(mod);
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(
    `Could not load Playwright from [${candidates.join(", ")}]: ${lastErr && lastErr.message}`,
  );
}

function resolveChromePath() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  if (fs.existsSync("/usr/bin/google-chrome")) return "/usr/bin/google-chrome";
  return undefined;
}

function startStaticServer(rootDir, port = 8155) {
  const rootAbs = path.resolve(rootDir);
  const sockets = new Set();

  const server = http.createServer((req, res) => {
    try {
      const urlObj = new URL(req.url || "/", `http://127.0.0.1:${port}`);
      let relPath = decodeURIComponent(urlObj.pathname);
      if (relPath === "/" || relPath === "") relPath = "/index.html";

      const targetPath = path.resolve(rootAbs, "." + relPath);
      if (!targetPath.startsWith(rootAbs + path.sep) && targetPath !== rootAbs) {
        res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Forbidden");
        return;
      }

      fs.stat(targetPath, (err, stat) => {
        if (err || !stat.isFile()) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Not Found");
          return;
        }

        const ext = path.extname(targetPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        const totalSize = stat.size;
        const rangeHeader = req.headers.range;

        if (rangeHeader) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
          if (!match) {
            res.writeHead(416, { "Content-Range": `bytes */${totalSize}` });
            res.end();
            return;
          }
          const start = match[1] ? parseInt(match[1], 10) : 0;
          const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;
          if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= totalSize) {
            res.writeHead(416, { "Content-Range": `bytes */${totalSize}` });
            res.end();
            return;
          }
          const chunkSize = end - start + 1;
          res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${totalSize}`,
            "Accept-Ranges": "bytes",
            "Content-Length": chunkSize,
            "Content-Type": contentType,
            "Cache-Control": "no-store",
          });
          fs.createReadStream(targetPath, { start, end }).pipe(res);
          return;
        }

        res.writeHead(200, {
          "Content-Length": totalSize,
          "Content-Type": contentType,
          "Accept-Ranges": "bytes",
          "Cache-Control": "no-store",
        });
        fs.createReadStream(targetPath).pipe(res);
      });
    } catch (e) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error");
    }
  });

  server.on("connection", (socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      resolve({
        url: `http://127.0.0.1:${port}`,
        port,
        close: () =>
          new Promise((resClose) => {
            for (const s of sockets) {
              try {
                s.destroy();
              } catch (_) {}
            }
            sockets.clear();
            server.close(() => resClose());
          }),
      });
    });
  });
}

function dateKeyOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildV2State(overrides = {}) {
  const base = {
    version: 2,
    profile: {
      goal: "Tăng cơ",
      minutes: 45,
      daysPerWeek: 4,
      environment: "gym",
      focus: ["Ngực", "Lưng"],
      weightKg: 70,
      heightCm: 175,
      age: 26,
      sex: "male",
      level: "intermediate",
    },
    plans: [],
    planExceptions: {},
    logs: [],
    foodLog: [],
    waterLog: {},
    weightLog: [],
    active: null,
  };
  return {
    ...base,
    ...overrides,
    profile: { ...base.profile, ...(overrides.profile || {}) },
  };
}

function seedYesterdayFood(items) {
  const yKey = dateKeyOffset(-1);
  return items.map((item, idx) => ({
    id: item.id || `seed_y_${idx + 1}`,
    date: yKey,
    meal: item.meal || "Bữa trưa",
    name: item.name || `Món mẫu ${idx + 1}`,
    kcal: item.kcal ?? 350,
    value: item.value ?? item.kcal ?? 350,
    grams: item.grams ?? 150,
    protein: item.protein !== undefined ? item.protein : 30,
    carbs: item.carbs !== undefined ? item.carbs : 35,
    fat: item.fat !== undefined ? item.fat : 10,
  }));
}

function seedWeightHistory(entries) {
  return entries.map((e) => ({
    date: e.date,
    weight: e.weight,
    kg: e.weight,
  }));
}

async function openApp(browser, opts = {}) {
  const {
    baseUrl = "http://127.0.0.1:8155",
    viewport = { width: 390, height: 844 },
    reducedMotion = "no-preference",
    seedLocalStorage = null,
    guestActive = false,
    isMobile = viewport.width <= 500,
    hasTouch = viewport.width <= 500,
  } = opts;

  const context = await browser.newContext({
    viewport,
    isMobile,
    hasTouch,
    reducedMotion,
  });

  if (seedLocalStorage !== null || guestActive) {
    await context.addInitScript(
      ({ lsData, guest }) => {
        if (lsData !== null) {
          localStorage.setItem("betterLabV2", JSON.stringify(lsData));
        }
        if (guest) {
          sessionStorage.setItem("betterme.guest.active", "yes");
        }
      },
      { lsData: seedLocalStorage, guest: guestActive },
    );
  }

  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => {
    pageErrors.push(err && err.message ? err.message : String(err));
  });
  page.on("dialog", (d) => d.accept().catch(() => {}));

  await page.goto(baseUrl + "/", { waitUntil: "domcontentloaded", timeout: 10000 });
  await page.waitForTimeout(250);

  return {
    context,
    page,
    pageErrors,
    close: async () => {
      await context.close().catch(() => {});
    },
  };
}

async function enterGuestIfWelcome(page) {
  const navBtn = page.locator("nav button").first();
  if (await navBtn.isVisible().catch(() => false)) return;

  const enterBtn = page
    .locator('#enter, button:has-text("Bắt đầu"), button:has-text("Tiếp tục"), button:has-text("Khách")')
    .first();
  if (await enterBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await enterBtn.click();
  }
  await page.locator("nav button").first().waitFor({ state: "visible", timeout: 5000 });
}

async function switchTab(page, indexOrLabel) {
  if (typeof indexOrLabel === "number") {
    const btn = page.locator("nav button").nth(indexOrLabel);
    await btn.waitFor({ state: "visible", timeout: 4000 });
    await btn.click();
  } else {
    const btn = page.locator("nav button", { hasText: indexOrLabel }).first();
    await btn.waitFor({ state: "visible", timeout: 4000 });
    await btn.click();
  }
  await page.waitForTimeout(150);
}

async function assertNoHorizontalOverflow(page, label = "") {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    metrics.scrollWidth <= metrics.innerWidth + 1,
    `Horizontal overflow ${label ? `(${label})` : ""}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
  );
}

async function assertMinTouchTarget(locator, minPx = 44, label = "") {
  await locator.waitFor({ state: "visible", timeout: 4000 });
  const box = await locator.boundingBox();
  assert.ok(box, `Element has no boundingBox ${label ? `(${label})` : ""}`);
  assert.ok(
    box.width >= minPx - 0.5 && box.height >= minPx - 0.5,
    `Touch target too small ${label ? `(${label})` : ""}: ${Math.round(box.width)}x${Math.round(box.height)}px < ${minPx}x${minPx}px`,
  );
}

function createSuite(name) {
  const tests = [];
  return {
    name,
    tests,
    test(title, fn, opts = {}) {
      tests.push({ title, fn, timeoutMs: opts.timeoutMs || 15000 });
    },
  };
}

function withTimeout(promise, ms, label) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Test timed out after ${ms}ms: ${label}`));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

async function runSuite(suite, ctx) {
  console.log(`\n=== ${suite.name} (${suite.tests.length} tests) ===`);
  let passed = 0;
  let failed = 0;
  const results = [];

  for (const t of suite.tests) {
    const start = Date.now();
    try {
      await withTimeout(Promise.resolve().then(() => t.fn(ctx)), t.timeoutMs, t.title);
      const ms = Date.now() - start;
      passed++;
      results.push({ title: t.title, status: "PASS", ms });
      console.log(`  [PASS] ${t.title} (${ms}ms)`);
    } catch (err) {
      const ms = Date.now() - start;
      failed++;
      const message = err && err.message ? err.message : String(err);
      results.push({ title: t.title, status: "FAIL", ms, error: message });
      console.log(`  [FAIL] ${t.title} (${ms}ms)\n         ${message.split("\n")[0]}`);
    }
  }

  console.log(`--- ${suite.name}: ${passed} passed, ${failed} failed ---`);
  return { name: suite.name, passed, failed, results };
}

module.exports = {
  loadPlaywright,
  resolveChromePath,
  startStaticServer,
  dateKeyOffset,
  buildV2State,
  seedYesterdayFood,
  seedWeightHistory,
  openApp,
  enterGuestIfWelcome,
  switchTab,
  assertNoHorizontalOverflow,
  assertMinTouchTarget,
  createSuite,
  runSuite,
};
