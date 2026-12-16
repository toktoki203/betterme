#!/usr/bin/env node
"use strict";

const path = require("node:path");
const {
  loadPlaywright,
  resolveChromePath,
  startStaticServer,
  runSuite,
} = require("./helpers.cjs");

const TIER_MAP = {
  "1": () => require("./tier1_features.cjs"),
  "2": () => require("./tier2_boundaries.cjs"),
  "3": () => require("./tier3_combinations.cjs"),
  "4": () => require("./tier4_scenarios.cjs"),
};

function parseArgs(argv) {
  let tier = "all";
  let port = Number(process.env.PORT || 8155);
  for (const arg of argv) {
    if (arg.startsWith("--tier=")) {
      tier = arg.slice("--tier=".length).trim().toLowerCase();
    } else if (arg.startsWith("--port=")) {
      const p = Number(arg.slice("--port=".length));
      if (!Number.isNaN(p) && p > 0) port = p;
    }
  }
  return { tier, port };
}

async function main() {
  const { tier, port } = parseArgs(process.argv.slice(2));
  const selectedKeys = tier === "all" ? ["1", "2", "3", "4"] : [tier];

  for (const k of selectedKeys) {
    if (!TIER_MAP[k]) {
      console.error(`Unknown --tier="${tier}". Expected 1, 2, 3, 4, or all.`);
      process.exit(2);
    }
  }

  const rootDir = path.resolve(__dirname, "../..");
  const { chromium } = loadPlaywright();
  const executablePath = resolveChromePath();

  const server = await startStaticServer(rootDir, port);
  let browser = null;
  let totalPassed = 0;
  let totalFailed = 0;

  try {
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu"],
    });

    console.log(`BetterMe E2E Runner — server=${server.url} tier=${tier}`);

    for (const k of selectedKeys) {
      const suite = TIER_MAP[k]();
      const res = await runSuite(suite, { browser, baseUrl: server.url });
      totalPassed += res.passed;
      totalFailed += res.failed;
    }

    console.log(`\n========================================`);
    console.log(`TOTAL: ${totalPassed} passed, ${totalFailed} failed (${totalPassed + totalFailed} total)`);
    console.log(`========================================`);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    await server.close().catch(() => {});
  }

  process.exit(totalFailed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("E2E Runner fatal error:", err);
  process.exit(1);
});
