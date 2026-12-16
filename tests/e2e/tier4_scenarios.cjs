"use strict";

const assert = require("node:assert/strict");
const {
  createSuite,
  openApp,
  enterGuestIfWelcome,
  switchTab,
  assertNoHorizontalOverflow,
  buildV2State,
  seedYesterdayFood,
  seedWeightHistory,
  dateKeyOffset,
} = require("./helpers.cjs");

const suite = createSuite("Tier 4 — End-to-End Real-World User Journeys");

suite.test("S1: First-time user — Welcome -> Guest -> Training -> Active Workout set log -> Reload persistence", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: false });
  try {
    await enterGuestIfWelcome(app.page);
    await assertNoHorizontalOverflow(app.page, "S1 Home");

    // Navigate Training tab and start workout
    await switchTab(app.page, 1);
    const startBtn = app.page.locator("button").filter({ hasText: /bắt đầu tập|tập ngay|vào buổi tập/i }).first();
    await startBtn.waitFor({ state: "visible", timeout: 4000 });
    await startBtn.click();
    await app.page.waitForTimeout(300);

    const doneBtn = app.page.locator("#activeRoot button, .active-workout button").filter({ hasText: /^xong$|✓/i }).first();
    await doneBtn.waitFor({ state: "visible", timeout: 3000 });
    await doneBtn.click();
    await app.page.waitForTimeout(250);

    // Reload and verify active session persisted
    await app.page.reload({ waitUntil: "domcontentloaded" });
    await app.page.waitForTimeout(300);
    const hasActive = await app.page.evaluate(() => {
      const raw = localStorage.getItem("betterLabV2");
      if (!raw) return false;
      const st = JSON.parse(raw);
      return Boolean(st.active && st.active.count >= 1);
    });
    assert.equal(hasActive, true, "Expected active workout progress to persist across reload");
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
}, { timeoutMs: 20000 });

suite.test("S2: Returning user — Coach review -> Copy Meal -> Progress 7/30/90 -> Reload persistence", async ({ browser, baseUrl }) => {
  const seed = buildV2State({
    foodLog: seedYesterdayFood([
      { id: "s2_y_1", meal: "Bữa trưa", name: "Thịt bò xào bông cải", kcal: 380, grams: 200, protein: 34, carbs: 18, fat: 16 },
    ]),
    weightLog: seedWeightHistory([
      { date: dateKeyOffset(-14), weight: 71.5 },
      { date: dateKeyOffset(-7), weight: 71.0 },
      { date: dateKeyOffset(-1), weight: 70.4 },
    ]),
  });

  const app = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: seed });
  try {
    await enterGuestIfWelcome(app.page);

    // 1. Check Coach tab
    await switchTab(app.page, 4);
    await assertNoHorizontalOverflow(app.page, "S2 Coach");

    // 2. Copy yesterday's meal in Nutrition tab
    await switchTab(app.page, 2);
    const copyBtn = app.page.locator("button").filter({ hasText: /chép từ hôm qua|sao chép bữa/i }).first();
    await copyBtn.waitFor({ state: "visible", timeout: 4000 });
    await copyBtn.click();
    await app.page.waitForTimeout(250);

    const confirmBtn = app.page.locator("button").filter({ hasText: /thêm vào/i }).first();
    await confirmBtn.waitFor({ state: "visible", timeout: 3000 });
    await confirmBtn.click();
    await app.page.waitForTimeout(250);

    // 3. Check Progress tab 7/30/90
    await switchTab(app.page, 3);
    const btn30 = app.page.locator("button").filter({ hasText: /^30(\s*ngày)?$/i }).first();
    await btn30.waitFor({ state: "visible", timeout: 3000 });
    await btn30.click();
    await app.page.waitForTimeout(150);

    // 4. Reload and confirm meal persisted
    await app.page.reload({ waitUntil: "domcontentloaded" });
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 2);
    assert.ok(
      await app.page.getByText("Thịt bò xào bông cải", { exact: false }).first().isVisible({ timeout: 3000 }).catch(() => false),
      "Expected copied meal to persist after reload",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
}, { timeoutMs: 20000 });

module.exports = suite;
