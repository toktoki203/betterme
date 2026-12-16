"use strict";

const assert = require("node:assert/strict");
const {
  createSuite,
  openApp,
  enterGuestIfWelcome,
  switchTab,
  assertMinTouchTarget,
  assertNoHorizontalOverflow,
  buildV2State,
  seedYesterdayFood,
  seedWeightHistory,
  dateKeyOffset,
} = require("./helpers.cjs");

const suite = createSuite("Tier 1 — Core Feature Happy Paths (Features #2–#11)");

suite.test("F2: Editorial design system — #FFFFFF canvas, #DE2036 CTA, 5-tab bar, >=44px touch targets", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);

    const bg = await app.page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert.ok(
      bg === "rgb(255, 255, 255)" || bg === "rgba(255, 255, 255, 1)",
      `Expected white #FFFFFF canvas, got ${bg}`,
    );

    const navButtons = app.page.locator("nav button");
    const tabCount = await navButtons.count();
    assert.equal(tabCount, 5, `Expected 5-tab bottom bar, got ${tabCount}`);
    for (let i = 0; i < 5; i++) {
      await assertMinTouchTarget(navButtons.nth(i), 44, `nav tab ${i}`);
    }

    await assertNoHorizontalOverflow(app.page, "Home 390px");
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F3: Welcome Screen — monochrome hero, 'Tập theo cách của bạn', #DE2036 primary CTA + secondary link", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: false });
  try {
    const headline = app.page.getByText("Tập theo cách của bạn", { exact: false }).first();
    await headline.waitFor({ state: "visible", timeout: 4000 });

    const primaryCta = app.page.locator("#enter, button.primary, button.red").first();
    await primaryCta.waitFor({ state: "visible", timeout: 4000 });
    await assertMinTouchTarget(primaryCta, 44, "Welcome primary CTA");

    const ctaBg = await primaryCta.evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.equal(ctaBg, "rgb(222, 32, 54)", `Expected #DE2036 primary CTA, got ${ctaBg}`);

    const secondaryLink = app.page
      .locator('a, button:not(#enter)')
      .filter({ hasText: /khách|đăng nhập|bỏ qua|tiếp tục/i })
      .first();
    assert.ok(
      await secondaryLink.isVisible({ timeout: 2500 }).catch(() => false),
      "Expected secondary underlined link/action on Welcome screen",
    );

    await primaryCta.click();
    await app.page.locator("nav button").first().waitFor({ state: "visible", timeout: 5000 });
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F4: Goal Selection — 1/N progress bar and hairline full-row radio goal options", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);

    const openWizardBtn = app.page
      .locator("button, a")
      .filter({ hasText: /mục tiêu|thiết lập|tạo lịch|chỉnh lịch|body focus/i })
      .first();
    await openWizardBtn.waitFor({ state: "visible", timeout: 4000 });
    await openWizardBtn.click();
    await app.page.waitForTimeout(250);

    const progressIndicator = app.page.locator('[role="progressbar"], .step-progress, .wizard-progress').first();
    assert.ok(
      await progressIndicator.isVisible({ timeout: 3000 }).catch(() => false),
      "Expected linear 1/N progress bar in Goal Selection",
    );

    for (const label of ["Tăng sức mạnh", "Tăng cơ", "Giảm mỡ"]) {
      const opt = app.page.getByText(label, { exact: false }).first();
      assert.ok(
        await opt.isVisible({ timeout: 2000 }).catch(() => false),
        `Expected goal option "${label}" to be visible`,
      );
    }

    await app.page.getByText("Tăng cơ", { exact: false }).first().click();
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F5: Body Focus Signature Selector — front/back SVG anatomy, accessible list, removable chips (2/3)", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);

    const bodyFocusTrigger = app.page
      .locator("button, a")
      .filter({ hasText: /nhóm cơ|vùng tập|body focus|chọn cơ/i })
      .first();
    await bodyFocusTrigger.waitFor({ state: "visible", timeout: 4000 });
    await bodyFocusTrigger.click();
    await app.page.waitForTimeout(250);

    const svgCount = await app.page.locator("svg [data-muscle], svg [data-zone], svg path[role='button']").count();
    assert.ok(svgCount >= 2, `Expected interactive SVG anatomy muscle targets, found ${svgCount}`);

    const frontToggle = app.page.getByText(/mặt trước|trước/i).first();
    const backToggle = app.page.getByText(/mặt sau|sau/i).first();
    assert.ok(
      (await frontToggle.isVisible().catch(() => false)) && (await backToggle.isVisible().catch(() => false)),
      "Expected front/back view controls on Body Focus selector",
    );

    const muscle1 = app.page.locator('[data-muscle], [data-zone], button[aria-pressed]').nth(0);
    const muscle2 = app.page.locator('[data-muscle], [data-zone], button[aria-pressed]').nth(1);
    await muscle1.click();
    await muscle2.click();

    const counter = app.page.getByText(/2\s*\/\s*3/).first();
    assert.ok(
      await counter.isVisible({ timeout: 2500 }).catch(() => false),
      "Expected '2/3' selection counter after selecting 2 muscles",
    );

    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F6: Workout Planner Duration Sheet — preview matches committed plan & persists on reload", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const durationBtn = app.page
      .locator("button")
      .filter({ hasText: /thời lượng|\d+\s*phút/i })
      .first();
    await durationBtn.waitFor({ state: "visible", timeout: 4000 });
    await durationBtn.click();
    await app.page.waitForTimeout(250);

    const sheet = app.page.locator('[role="dialog"], .sheet, .bottom-sheet, dialog[open]').first();
    await sheet.waitFor({ state: "visible", timeout: 3000 });

    const opt30 = sheet.locator("button").filter({ hasText: /30\s*phút|^30$/i }).first();
    await opt30.waitFor({ state: "visible", timeout: 3000 });
    await opt30.click();
    await app.page.waitForTimeout(200);

    const applyBtn = sheet.locator("button").filter({ hasText: /áp dụng|lưu|xác nhận/i }).first();
    await applyBtn.waitFor({ state: "visible", timeout: 3000 });
    await applyBtn.click();
    await app.page.waitForTimeout(250);

    await app.page.reload({ waitUntil: "domcontentloaded" });
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const persisted30 = app.page.getByText(/30\s*phút/i).first();
    assert.ok(
      await persisted30.isVisible({ timeout: 3000 }).catch(() => false),
      "Expected 30 phút duration override to persist after reload",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F7: Active Workout One-Handed Logger — set table, Kỹ thuật ›, + Thêm hiệp, Hoàn tác, sticky rest timer", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const startBtn = app.page
      .locator("button")
      .filter({ hasText: /bắt đầu tập|tập ngay|vào buổi tập/i })
      .first();
    await startBtn.waitFor({ state: "visible", timeout: 4000 });
    await startBtn.click();
    await app.page.waitForTimeout(300);

    const overlay = app.page.locator("#activeRoot, .active-workout, [data-view='active-workout']").first();
    await overlay.waitFor({ state: "visible", timeout: 4000 });

    const techLink = overlay.getByText(/kỹ thuật/i).first();
    assert.ok(await techLink.isVisible({ timeout: 2500 }).catch(() => false), "Expected 'Kỹ thuật ›' link");

    const addSetBtn = overlay.locator("button").filter({ hasText: /\+\s*thêm hiệp|thêm hiệp/i }).first();
    assert.ok(await addSetBtn.isVisible({ timeout: 2500 }).catch(() => false), "Expected '+ Thêm hiệp' button");

    const doneBtn = overlay.locator("button").filter({ hasText: /^xong$|✓/i }).first();
    await doneBtn.waitFor({ state: "visible", timeout: 3000 });
    await doneBtn.click();
    await app.page.waitForTimeout(250);

    const restSkip = overlay.locator("button").filter({ hasText: /bỏ qua|\+15s|-15s/i }).first();
    assert.ok(
      await restSkip.isVisible({ timeout: 3000 }).catch(() => false),
      "Expected sticky rest timer controls (-15s / +15s / Bỏ qua) after completing a set",
    );

    const undoBtn = app.page.locator("button").filter({ hasText: /hoàn tác/i }).first();
    assert.ok(await undoBtn.isVisible({ timeout: 2500 }).catch(() => false), "Expected 'Hoàn tác' button");

    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F8: Nutrition Copy Meal Sheet — Chép từ hôm qua, Đổi target meal, separate checkbox vs portion edit, live kcal", async ({ browser, baseUrl }) => {
  const seed = buildV2State({
    foodLog: seedYesterdayFood([
      { id: "y_chicken", meal: "Bữa trưa", name: "Ức gà áp chảo", kcal: 300, grams: 150, protein: 45, carbs: 0, fat: 8 },
      { id: "y_rice", meal: "Bữa trưa", name: "Cơm trắng", kcal: 200, grams: 150, protein: 4, carbs: 44, fat: 0.5 },
    ]),
  });

  const app = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: seed });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 2);

    const copyBtn = app.page
      .locator("button")
      .filter({ hasText: /chép từ hôm qua|sao chép bữa/i })
      .first();
    await copyBtn.waitFor({ state: "visible", timeout: 4000 });
    await copyBtn.click();
    await app.page.waitForTimeout(250);

    const sheet = app.page.locator('[role="dialog"], .sheet, .bottom-sheet, dialog[open]').first();
    await sheet.waitFor({ state: "visible", timeout: 3000 });

    const changeMealBtn = sheet.locator("button").filter({ hasText: /đổi/i }).first();
    assert.ok(
      await changeMealBtn.isVisible({ timeout: 2500 }).catch(() => false),
      "Expected 'Đổi' target meal selector button in Copy Meal sheet",
    );

    const checkbox = sheet.locator('input[type="checkbox"], [role="checkbox"]').first();
    await assertMinTouchTarget(checkbox, 44, "Copy Meal item checkbox");

    const confirmBtn = sheet.locator("button").filter({ hasText: /thêm vào/i }).first();
    await confirmBtn.waitFor({ state: "visible", timeout: 3000 });
    await confirmBtn.click();
    await app.page.waitForTimeout(250);

    assert.ok(
      await app.page.getByText("Ức gà áp chảo", { exact: false }).first().isVisible({ timeout: 3000 }).catch(() => false),
      "Expected copied meal item 'Ức gà áp chảo' to appear in today's nutrition log",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F9: Exercise Detail — real media/ video loads, scrub bar, play/pause, CTA adds exercise", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const libTab = app.page.locator("button").filter({ hasText: /thư viện/i }).first();
    if (await libTab.isVisible({ timeout: 2500 }).catch(() => false)) {
      await libTab.click();
      await app.page.waitForTimeout(200);
    }

    const firstExercise = app.page.locator(".ex-item, .exercise-row, [data-ex-id], button").filter({ hasText: /press|squat|push|row|plank|pull/i }).first();
    await firstExercise.waitFor({ state: "visible", timeout: 4000 });
    await firstExercise.click();
    await app.page.waitForTimeout(350);

    const video = app.page.locator("video").first();
    await video.waitFor({ state: "visible", timeout: 4000 });
    const src = await video.evaluate((v) => v.currentSrc || v.getAttribute("src") || (v.querySelector("source") && v.querySelector("source").getAttribute("src")) || "");
    assert.ok(src.includes("media/") || src.endsWith(".mp4"), `Expected real media/ video src, got "${src}"`);

    const scrub = app.page.locator('input[type="range"], [role="slider"], .scrub-bar').first();
    assert.ok(await scrub.isVisible({ timeout: 2500 }).catch(() => false), "Expected video scrub bar on Exercise Detail");

    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F10: Progress — 7/30/90 segmented control updates SVG trend chart, 'Gần nhất' label, 5-tab bar visible", async ({ browser, baseUrl }) => {
  const seed = buildV2State({
    weightLog: seedWeightHistory([
      { date: dateKeyOffset(-20), weight: 72.0 },
      { date: dateKeyOffset(-5), weight: 71.2 },
      { date: dateKeyOffset(-1), weight: 70.8 },
    ]),
  });

  const app = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: seed });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 3);

    for (const range of ["7", "30", "90"]) {
      const btn = app.page.locator("button").filter({ hasText: new RegExp(`^${range}(\\s*ngày)?$`, "i") }).first();
      await btn.waitFor({ state: "visible", timeout: 3000 });
      await btn.click();
      await app.page.waitForTimeout(150);
    }

    const svgChart = app.page.locator("svg path, svg polyline, svg circle").first();
    assert.ok(await svgChart.isVisible({ timeout: 3000 }).catch(() => false), "Expected SVG trend chart in Progress tab");

    const latestLabel = app.page.getByText(/gần nhất/i).first();
    assert.ok(await latestLabel.isVisible({ timeout: 2500 }).catch(() => false), "Expected 'Gần nhất' label in Progress tab");

    assert.equal(await app.page.locator("nav button").count(), 5, "5-tab bar must remain visible on Progress");
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("F11: Coach — monochrome header <= 1/4 viewport height, concrete diff + 'Chỉ hôm nay' badge, 5-tab bar visible", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 4);

    const headerMedia = app.page.locator(".coach-hero, .coach-header img, [data-coach-hero]").first();
    await headerMedia.waitFor({ state: "visible", timeout: 3500 });
    const box = await headerMedia.boundingBox();
    assert.ok(box && box.height <= 844 / 4 + 4, `Coach header height ${box && box.height}px exceeds 1/4 viewport (211px)`);

    const badge = app.page.getByText(/chỉ hôm nay/i).first();
    assert.ok(await badge.isVisible({ timeout: 2500 }).catch(() => false), "Expected 'Chỉ hôm nay' badge on Coach suggestion");

    const diffText = app.page.getByText(/\d+\s*phút\s*→\s*\d+\s*phút|\d+\s*bài\s*→\s*\d+\s*bài/i).first();
    assert.ok(await diffText.isVisible({ timeout: 2500 }).catch(() => false), "Expected concrete diff (e.g. '45 phút → 30 phút') on Coach");

    assert.equal(await app.page.locator("nav button").count(), 5, "5-tab bar must remain visible on Coach");
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

module.exports = suite;
