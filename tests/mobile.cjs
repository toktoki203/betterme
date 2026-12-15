// Start server from repo root on port 8150. Install playwright and Chromium before running with Node.
const { chromium } = require(process.env.PW || "playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
  });
  try {
    const p = await b.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => d.accept());
    await p.goto("http://127.0.0.1:8150/");
    await p.click("#enter");
    await p.waitForSelector("nav button");
    await p.click("header .on");
    await p.click("text=Thoát chế độ khách");
    await p.click("#enter");
    await p.waitForSelector("nav button");
    for (let width of [320, 390, 430, 768, 1280]) {
      await p.setViewportSize({ width, height: 844 });
      for (let i of [0, 1, 2, 3, 4])
        assert.equal(
          await p.evaluate((i) => {
            go(i);
            return document.documentElement.scrollWidth <= innerWidth;
          }, i),
          true,
        );
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => {
      go(0);
      config();
    });
    await p.fill("#mins", "30");
    await p.click("form button[type=submit],form button.red");
    await p.waitForFunction(() => state.plans.length === 1);
    await p.evaluate(() => {
      config();
      $("#goal").value = "Tăng cơ";
      $("form").requestSubmit();
    });
    assert.equal(await p.evaluate(() => state.plans.length), 2);
    await p.evaluate(() => {
      add();
      $("#food").value = "Demo";
      $("#energy").value = "165";
      $("#grams").value = 150;
      $("form").requestSubmit();
    });
    assert.equal(await p.evaluate(() => meals()[0].value), 247.5);
    await p.evaluate(() => {
      water();
      hydration();
      d.close();
      start();
      complete(0);
      complete(0);
    });
    assert.equal(await p.evaluate(() => state.active.count), 1);
    let deadline = await p.evaluate(() => state.active.rest);
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector("nav button");
    assert.equal(
      await p.evaluate(() => {
        start();
        return state.active.rest;
      }),
      deadline,
    );
    assert.equal(
      await p.evaluate(() => {
        undoSet();
        complete(0);
        finish(true);
        return state.logs.at(-1).status;
      }),
      "partially_completed",
    );
    assert.equal(
      await p.evaluate(() => {
        start();
        let a = state.active;
        while (a.count < a.queue.length) {
          a.rest = 0;
          work();
          if ($("#kg")) $("#kg").value = 10;
          let c = a.count;
          complete(c);
          if (c === a.count) throw Error("set");
        }
        finish(false);
        return !!daily(today);
      }),
      true,
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForFunction(() => !play);
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.context().setOffline(false);

    // V2 UI checks: environments, Body Focus wizard, Exercise Detail player & swap, Coach review
    await p.evaluate(() => {
      go(0);
      setEnvQuick("calisthenics");
    });
    assert.equal(
      await p.evaluate(() => normalizeProfileV2(profile()).environment),
      "calisthenics",
    );
    await p.evaluate(() => {
      setEnvQuick("gym");
      setQuickMin(30);
      go(1);
    });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    await p.evaluate(() => {
      demo("cable_lateral");
      toggleSpeed();
      toggleMirror();
    });
    assert.equal(await p.evaluate(() => speed), 0.5);
    assert.equal(await p.evaluate(() => mirrorSide), true);
    assert.ok(
      await p.evaluate(() =>
        $("#exVideo")?.getAttribute("src")?.includes("loop-right.mp4"),
      ),
    );
    await p.evaluate(() => {
      closeModal();
      bodyFocusWizard(0);
      bodyFocusWizard(2);
      bodyFocusWizard(3);
      bodyFocusWizard(4);
      bodyFocusWizard(5);
      saveWizardPlan();
    });
    assert.equal(await p.evaluate(() => !d.open), true);

    // Native Mobile V2 checks: Check-in Streak, Hevy Active Workout + Mini-Player, Fitbod Segmented Library, Food Timeline Undo, 90d Progress
    await p.evaluate(() => {
      go(0);
      state.checkins = [];
      checkInToday();
    });
    assert.equal(
      await p.evaluate(() => computeStreakV2(state, today).checkedToday),
      true,
    );

    // Start single exercise -> Hevy full-screen Active Workout hides nav, shows inline loop.mp4 video, minimize shows #miniBar
    await p.evaluate(() => {
      startSingle("incline_press");
      addSetToActive("incline_press");
    });
    assert.equal(
      await p.evaluate(
        () =>
          !$("#activeRoot").hidden &&
          document.body.classList.contains("workout-fullscreen") &&
          state.active.queue.length === 4 &&
          $("#awLiveVideo")?.getAttribute("src")?.includes("incline_press/v1/m/loop.mp4"),
      ),
      true,
    );
    await p.evaluate(() => minimizeWorkout());
    assert.equal(
      await p.evaluate(() => $("#activeRoot").hidden && !$("#miniBar").hidden),
      true,
    );
    await p.evaluate(() => {
      resumeWorkout();
      toggleSetRow(0);
      finish(true);
    });
    assert.equal(await p.evaluate(() => state.active), null);

    // Fitbod Segmented Control (Plan vs Library), Food Timeline Undo, 90-day Progress
    await p.evaluate(() => {
      go(1);
      workoutSubTab = "library";
      render();
    });
    assert.ok(await p.evaluate(() => !!$("#libSearch")));

    await p.evaluate(() => {
      go(2);
      const beforeCount = state.food.length;
      removeRow("food", 0, true);
      if (state.food.length !== beforeCount - 1) throw Error("removeFood");
      undoRemove();
      if (state.food.length !== beforeCount) throw Error("undoFood");
      go(3);
      range = 90;
      render();
    });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );

    assert.deepEqual(errors, []);
    console.log("Mobile checks passed");
  } finally {
    await b.close();
  }
})();
