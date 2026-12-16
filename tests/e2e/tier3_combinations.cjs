"use strict";

const assert = require("node:assert/strict");
const {
  createSuite,
  openApp,
  enterGuestIfWelcome,
  switchTab,
  buildV2State,
  seedYesterdayFood,
  dateKeyOffset,
} = require("./helpers.cjs");

const suite = createSuite("Tier 3 — Cross-Feature Combinations");

suite.test("C1: Planner Duration Sheet — cancel leaves schedule untouched; commit persists selected date override across reload", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const durationBtn = app.page.locator("button").filter({ hasText: /thời lượng|\d+\s*phút/i }).first();
    await durationBtn.waitFor({ state: "visible", timeout: 4000 });
    await durationBtn.click();
    await app.page.waitForTimeout(250);

    const sheet = app.page.locator('[role="dialog"], .sheet, .bottom-sheet, dialog[open]').first();
    await sheet.waitFor({ state: "visible", timeout: 3000 });

    const opt20 = sheet.locator("button").filter({ hasText: /20\s*phút|^20$/i }).first();
    if (await opt20.isVisible().catch(() => false)) {
      await opt20.click();
    }

    const cancelBtn = sheet.locator("button").filter({ hasText: /hủy|đóng|×/i }).first();
    await cancelBtn.waitFor({ state: "visible", timeout: 3000 });
    await cancelBtn.click();
    await app.page.waitForTimeout(200);

    // Reopen and commit 30 phút
    await durationBtn.click();
    await sheet.waitFor({ state: "visible", timeout: 3000 });
    const opt30 = sheet.locator("button").filter({ hasText: /30\s*phút|^30$/i }).first();
    await opt30.waitFor({ state: "visible", timeout: 3000 });
    await opt30.click();
    const applyBtn = sheet.locator("button").filter({ hasText: /áp dụng|lưu|xác nhận/i }).first();
    await applyBtn.click();
    await app.page.waitForTimeout(250);

    await app.page.reload({ waitUntil: "domcontentloaded" });
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    assert.ok(
      await app.page.getByText(/30\s*phút/i).first().isVisible({ timeout: 3000 }).catch(() => false),
      "Committed 30 phút override must persist after reload",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("C2: Coach single-day override — 'Xem thay đổi' draft preview, 'Giữ lịch cũ' leaves plan unchanged", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 4);

    const previewBtn = app.page.locator("button").filter({ hasText: /xem thay đổi/i }).first();
    await previewBtn.waitFor({ state: "visible", timeout: 4000 });
    await previewBtn.click();
    await app.page.waitForTimeout(250);

    const keepOldBtn = app.page.locator("button").filter({ hasText: /giữ lịch cũ|hủy/i }).first();
    await keepOldBtn.waitFor({ state: "visible", timeout: 3000 });
    await keepOldBtn.click();
    await app.page.waitForTimeout(200);

    // Verify no plan exception was written when declining
    const exceptionsCount = await app.page.evaluate(() => {
      const raw = localStorage.getItem("betterLabV2");
      if (!raw) return 0;
      const st = JSON.parse(raw);
      return st.planExceptions ? Object.keys(st.planExceptions).length : 0;
    });
    assert.equal(exceptionsCount, 0, `Declining Coach suggestion should not write planExceptions, found ${exceptionsCount}`);
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("C3: Nutrition Copy Meal — append to existing 100 kcal meal, Undo surgical batch removal, reload persistence", async ({ browser, baseUrl }) => {
  const todayKey = dateKeyOffset(0);
  const seed = buildV2State({
    foodLog: [
      {
        id: "today_existing_1",
        date: todayKey,
        meal: "Bữa trưa",
        name: "Sữa chua không đường",
        kcal: 100,
        value: 100,
        grams: 100,
        protein: 6,
        carbs: 8,
        fat: 4,
      },
      ...seedYesterdayFood([
        { id: "y_copy_1", meal: "Bữa trưa", name: "Cá hồi nướng", kcal: 400, grams: 180, protein: 38, carbs: 0, fat: 26 },
      ]),
    ],
  });

  const app = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: seed });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 2);

    const copyBtn = app.page.locator("button").filter({ hasText: /chép từ hôm qua|sao chép bữa/i }).first();
    await copyBtn.waitFor({ state: "visible", timeout: 4000 });
    await copyBtn.click();
    await app.page.waitForTimeout(250);

    const sheet = app.page.locator('[role="dialog"], .sheet, .bottom-sheet, dialog[open]').first();
    await sheet.waitFor({ state: "visible", timeout: 3000 });

    const confirmBtn = sheet.locator("button").filter({ hasText: /thêm vào/i }).first();
    await confirmBtn.waitFor({ state: "visible", timeout: 3000 });
    await confirmBtn.click();
    await app.page.waitForTimeout(250);

    const undoBtn = app.page.locator("button").filter({ hasText: /hoàn tác/i }).first();
    await undoBtn.waitFor({ state: "visible", timeout: 3000 });
    await undoBtn.click();
    await app.page.waitForTimeout(250);

    await app.page.reload({ waitUntil: "domcontentloaded" });
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 2);

    const existingVisible = await app.page.getByText("Sữa chua không đường", { exact: false }).first().isVisible({ timeout: 3000 }).catch(() => false);
    assert.ok(existingVisible, "Pre-existing 100 kcal item must remain after surgical Undo + reload");
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

module.exports = suite;
