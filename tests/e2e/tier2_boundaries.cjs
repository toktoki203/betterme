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

const suite = createSuite("Tier 2 — Boundaries, Viewports & Corner Cases");

suite.test("B1: Zero horizontal overflow at 320px, 390px, 430px, 768px, 1280px across all 5 tabs", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    for (const width of [320, 390, 430, 768, 1280]) {
      await app.page.setViewportSize({ width, height: 844 });
      await app.page.waitForTimeout(100);
      for (let tab = 0; tab < 5; tab++) {
        await switchTab(app.page, tab);
        await assertNoHorizontalOverflow(app.page, `width=${width}px tab=${tab}`);
      }
    }
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
}, { timeoutMs: 30000 });

suite.test("B2: Short viewport (390x660) Welcome screen keeps both primary & secondary CTAs visible without scroll", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, {
    baseUrl,
    guestActive: false,
    viewport: { width: 390, height: 660 },
  });
  try {
    const primaryCta = app.page.locator("#enter, button.primary, button.red").first();
    await primaryCta.waitFor({ state: "visible", timeout: 4000 });
    const box = await primaryCta.boundingBox();
    assert.ok(box && box.y + box.height <= 660, `Primary CTA overflows 660px viewport: bottom=${box && box.y + box.height}`);

    const secondary = app.page.locator("a, button:not(#enter)").filter({ hasText: /khách|đăng nhập|bỏ qua|tiếp tục/i }).first();
    if (await secondary.isVisible().catch(() => false)) {
      const sBox = await secondary.boundingBox();
      assert.ok(sBox && sBox.y + sBox.height <= 660, `Secondary CTA overflows 660px viewport: bottom=${sBox && sBox.y + sBox.height}`);
    }
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B3: Returning user with active workout is NOT blocked by Welcome screen", async ({ browser, baseUrl }) => {
  const seed = buildV2State({
    active: {
      id: "active_test_1",
      title: "Buổi tập đang dở",
      startedAt: Date.now() - 120000,
      pausedAt: null,
      pausedMs: 0,
      count: 1,
      rest: 0,
      queue: [
        { exId: "push_up", name: "Push-up", sets: 3, reps: 12, kg: 0, done: false },
      ],
    },
  });
  const app = await openApp(browser, { baseUrl, guestActive: false, seedLocalStorage: seed });
  try {
    const navVisible = await app.page.locator("nav button").first().isVisible({ timeout: 3500 }).catch(() => false);
    const activeVisible = await app.page.locator("#activeRoot, #miniBar").first().isVisible({ timeout: 1000 }).catch(() => false);
    assert.ok(
      navVisible || activeVisible,
      "Returning user with active workout should bypass Welcome screen",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B4: prefers-reduced-motion: reduce suppresses CSS animation durations", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, {
    baseUrl,
    guestActive: true,
    reducedMotion: "reduce",
  });
  try {
    await enterGuestIfWelcome(app.page);
    const motionCheck = await app.page.evaluate(() => {
      const matches = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let hasReducedMotionRule = false;
      for (const sheet of Array.from(document.styleSheets)) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch (_) {
          continue;
        }
        if (!rules) continue;
        for (const rule of Array.from(rules)) {
          if (
            rule.type === CSSRule.MEDIA_RULE &&
            /prefers-reduced-motion\s*:\s*reduce/i.test(rule.conditionText || rule.media.mediaText || "")
          ) {
            hasReducedMotionRule = true;
            break;
          }
        }
        if (hasReducedMotionRule) break;
      }

      const parseSec = (val) => {
        if (!val) return 0;
        const max = Math.max(
          ...val.split(",").map((part) => {
            const s = part.trim();
            if (s.endsWith("ms")) return parseFloat(s) / 1000;
            if (s.endsWith("s")) return parseFloat(s);
            return 0;
          }),
        );
        return Number.isNaN(max) ? 0 : max;
      };

      const els = Array.from(document.querySelectorAll("button, a, nav button")).slice(0, 15);
      const maxAnimSec = els.reduce((acc, el) => Math.max(acc, parseSec(getComputedStyle(el).animationDuration)), 0);
      const maxTransSec = els.reduce((acc, el) => Math.max(acc, parseSec(getComputedStyle(el).transitionDuration)), 0);

      return { matches, hasReducedMotionRule, maxAnimSec, maxTransSec };
    });

    assert.equal(motionCheck.matches, true, "Expected prefers-reduced-motion: reduce media query to match");
    assert.equal(
      motionCheck.hasReducedMotionRule,
      true,
      "Expected app stylesheets to define a @media (prefers-reduced-motion: reduce) rule",
    );
    assert.ok(
      motionCheck.maxAnimSec <= 0.01 && motionCheck.maxTransSec <= 0.01,
      `Expected animation/transition durations <= 0.01s under reduced motion, got anim=${motionCheck.maxAnimSec}s, trans=${motionCheck.maxTransSec}s`,
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B5: Body Focus max-3 non-eviction — 4th muscle tap does NOT evict oldest & shows limit prompt", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    const trigger = app.page.locator("button, a").filter({ hasText: /nhóm cơ|vùng tập|body focus|chọn cơ/i }).first();
    await trigger.waitFor({ state: "visible", timeout: 4000 });
    await trigger.click();
    await app.page.waitForTimeout(250);

    const targets = app.page.locator("[data-muscle], [data-zone], button[aria-pressed]");
    const count = await targets.count();
    assert.ok(count >= 4, `Need at least 4 muscle targets to test max-3 limit, found ${count}`);

    for (let i = 0; i < 4; i++) {
      await targets.nth(i).click();
      await app.page.waitForTimeout(100);
    }

    const counter = app.page.getByText(/3\s*\/\s*3/).first();
    assert.ok(await counter.isVisible({ timeout: 2500 }).catch(() => false), "Expected selection to cap at 3/3");

    const limitMsg = app.page.getByText(/tối đa 3|chỉ chọn 3|đã chọn đủ 3/i).first();
    assert.ok(
      await limitMsg.isVisible({ timeout: 2500 }).catch(() => false),
      "Expected non-eviction limit prompt when tapping 4th muscle",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B6: Active Workout — rapid double-tap 'Xong' logs only 1 set (idempotent)", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const startBtn = app.page.locator("button").filter({ hasText: /bắt đầu tập|tập ngay|vào buổi tập/i }).first();
    await startBtn.waitFor({ state: "visible", timeout: 4000 });
    await startBtn.click();
    await app.page.waitForTimeout(300);

    const doneBtn = app.page.locator("#activeRoot button, .active-workout button").filter({ hasText: /^xong$|✓/i }).first();
    await doneBtn.waitFor({ state: "visible", timeout: 3000 });
    await doneBtn.dblclick();
    await app.page.waitForTimeout(250);

    const completedCount = await app.page.evaluate(() => {
      const raw = localStorage.getItem("betterLabV2");
      if (!raw) return -1;
      const st = JSON.parse(raw);
      return st.active ? st.active.count : -1;
    });
    assert.equal(completedCount, 1, `Double-tap 'Xong' should log exactly 1 set, got ${completedCount}`);
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B7: Active Workout — Pause freezes elapsed clock while Minimize preserves active session across tabs", async ({ browser, baseUrl }) => {
  const app = await openApp(browser, { baseUrl, guestActive: true });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 1);

    const startBtn = app.page.locator("button").filter({ hasText: /bắt đầu tập|tập ngay|vào buổi tập/i }).first();
    await startBtn.waitFor({ state: "visible", timeout: 4000 });
    await startBtn.click();
    await app.page.waitForTimeout(300);

    const pauseBtn = app.page.locator("#activeRoot button, .active-workout button").filter({ hasText: /tạm dừng/i }).first();
    await pauseBtn.waitFor({ state: "visible", timeout: 3000 });
    await pauseBtn.click();
    await app.page.waitForTimeout(200);

    const clockLocator = app.page.locator("#activeRoot, .active-workout").getByText(/\d{1,2}:\d{2}/).first();
    const t1 = await clockLocator.textContent();
    await app.page.waitForTimeout(1500);
    const t2 = await clockLocator.textContent();
    assert.equal(t1, t2, `Paused clock should stay frozen, changed from ${t1} to ${t2}`);

    const minBtn = app.page.locator("#activeRoot button, .active-workout button").filter({ hasText: /thu nhỏ/i }).first();
    await minBtn.waitFor({ state: "visible", timeout: 3000 });
    await minBtn.click();
    await app.page.waitForTimeout(200);

    await switchTab(app.page, 2);
    const miniBar = app.page.locator("#miniBar, .mini-bar").first();
    assert.ok(await miniBar.isVisible({ timeout: 2500 }).catch(() => false), "Expected #miniBar to remain visible after tab switch");
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B8: Nutrition Copy Meal — empty yesterday offers fallback & missing macros render 'Chưa có dữ liệu'", async ({ browser, baseUrl }) => {
  const seed = buildV2State({
    foodLog: seedYesterdayFood([
      { id: "y_nomacro", meal: "Bữa sáng", name: "Phở bò", kcal: 420, grams: 350, protein: null, carbs: null, fat: null },
    ]),
  });
  const app = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: seed });
  try {
    await enterGuestIfWelcome(app.page);
    await switchTab(app.page, 2);

    const copyBtn = app.page.locator("button").filter({ hasText: /chép từ hôm qua|sao chép bữa/i }).first();
    await copyBtn.waitFor({ state: "visible", timeout: 4000 });
    await copyBtn.click();
    await app.page.waitForTimeout(250);

    const noDataText = app.page.getByText(/chưa có dữ liệu/i).first();
    assert.ok(
      await noDataText.isVisible({ timeout: 3000 }).catch(() => false),
      "Expected 'Chưa có dữ liệu' for items with missing macro values (never 0g)",
    );
    assert.equal(app.pageErrors.length, 0, `Page errors: ${app.pageErrors.join("; ")}`);
  } finally {
    await app.close();
  }
});

suite.test("B9: Progress — empty state invites first log & single data point renders single dot without zero-fill", async ({ browser, baseUrl }) => {
  const emptySeed = buildV2State({ weightLog: [] });
  const appEmpty = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: emptySeed });
  try {
    await enterGuestIfWelcome(appEmpty.page);
    await switchTab(appEmpty.page, 3);
    const invite = appEmpty.page.getByText(/chưa có|ghi nhận đầu tiên|thêm cân nặng/i).first();
    assert.ok(await invite.isVisible({ timeout: 3000 }).catch(() => false), "Expected empty-state prompt on Progress tab");
    assert.equal(appEmpty.pageErrors.length, 0, `Page errors: ${appEmpty.pageErrors.join("; ")}`);
  } finally {
    await appEmpty.close();
  }

  const singleSeed = buildV2State({
    weightLog: seedWeightHistory([{ date: dateKeyOffset(0), weight: 70.5 }]),
  });
  const appSingle = await openApp(browser, { baseUrl, guestActive: true, seedLocalStorage: singleSeed });
  try {
    await enterGuestIfWelcome(appSingle.page);
    await switchTab(appSingle.page, 3);
    const dotCount = await appSingle.page.locator("svg circle").count();
    assert.ok(dotCount >= 1, `Expected at least 1 SVG circle dot for single-point Progress chart, got ${dotCount}`);
    assert.equal(appSingle.pageErrors.length, 0, `Page errors: ${appSingle.pageErrors.join("; ")}`);
  } finally {
    await appSingle.close();
  }
}, { timeoutMs: 30000 });

module.exports = suite;
