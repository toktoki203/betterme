const { test } = require("node:test"),
  assert = require("node:assert/strict");
const {
  estimate,
  portion,
  routine,
  total,
  average,
  waterOn,
  volume,
  coach,
  catalog,
} = require("../src/engine");
const key = "2026-12-15",
  p = {
    days: [1, 3, 5],
    min: 45,
    gear: "Không cần tạ",
    level: "Mới tập",
    avoid: [],
  };
test("T01 minutes", () => {
  for (let min of [9, 91, 12.1, NaN])
    assert.throws(() => routine({ ...p, min }, key));
});
test("T02 budget and patterns", () => {
  for (let min = 10; min <= 90; min++) {
    let r = routine({ ...p, min }, key);
    assert.ok(r.seconds <= min * 60 && r.queue.length > 0);
    if (min >= 15)
      assert.deepEqual(
        r.ids.slice(0, 4).map((i) => catalog[i].pattern),
        ["squat", "pull", "push", "hinge"],
      );
  }
});
test("T03 limitations", () => {
  let r = routine({ ...p, min: 90, avoid: [4] }, key);
  assert.ok(
    !r.ids.includes(4) &&
      !r.ids.some((i) => catalog[i].weight) &&
      Math.max(...Object.values(r.counts)) <= 2,
  );
});
test("T09 water midnight", () =>
  assert.equal(
    waterOn(
      [
        { amountMl: 250, localDate: key },
        { amountMl: 500, localDate: "2026-12-16" },
      ],
      key,
    ),
    250,
  ));
test("T10 label and fallback", () => {
  let f = { p: 31, c: 0, f: 3.6, value: 165 };
  assert.equal(portion(f, 150).value, 247.5);
  assert.equal(portion(f, 150).p, 46.5);
  assert.equal(portion({ ...f, value: "" }, 100).value, 156.4);
});
test("T11 estimate excludes workout energy", () => {
  let a = { age: 30, sex: "m", cm: 175, kg: 70, pal: 1.375 };
  assert.deepEqual(estimate(a), { bmi: 22.9, ree: 1649, tdee: 2267 });
  assert.deepEqual(estimate({ ...a, burn: 500 }), estimate(a));
  assert.equal(estimate({ ...a, special: true }), null);
  assert.equal(estimate({ ...a, age: 15 }), null);
});
test("T13 rolling days", () => {
  assert.equal(average([], key), null);
  assert.equal(
    average(
      [
        { key: "2026-12-08", value: 90 },
        { key, value: 72 },
      ],
      key,
    ),
    72,
  );
  assert.equal(total([{ value: 10 }], "p"), null);
});
test("volume and fatigue", () => {
  assert.equal(volume([{ kg: 10, reps: 8 }, { reps: 10 }]), 80);
  assert.equal(coach(p, [], true, false)[0], "W04");
});

const lib = require("../src/library"),
  {
    filterExercises,
    planSessionV2,
    planWeekV2,
    replaceCandidatesV2,
    doubleProgressionV2,
    coachSessionReviewV2,
  } = require("../src/engine");

test("V2 library & rig coverage", () => {
  const fs = require("fs"),
    path = require("path"),
    rig = require("../src/rig");
  assert.equal(lib.EXERCISES.length, 54);
  for (let e of lib.EXERCISES) {
    assert.equal(rig.has(e.id), true, "missing rig for " + e.id);
    assert.equal(e.phase_vi.length, 3);
    assert.ok(e.media && e.media.video && e.media.poster && e.media.plate);
    for (let k of ["video", "poster", "plate"]) {
      assert.ok(fs.existsSync(path.join(__dirname, "..", e.media[k])), "missing file " + e.media[k]);
    }
    if (e.per_side) {
      assert.ok(e.media.video_left && e.media.video_right && e.media.poster_left && e.media.poster_right);
      for (let k of ["video_left", "video_right", "poster_left", "poster_right"]) {
        assert.ok(fs.existsSync(path.join(__dirname, "..", e.media[k])), "missing file " + e.media[k]);
      }
    }
  }
});

test("V2 environments & separate band/anchor gate", () => {
  const bandOnly = planSessionV2(
    { environment: "home", equipment: ["band"], days: [0, 2, 4], min: 45, level: "Trung cấp" },
    "F1",
  );
  assert.ok(!bandOnly.ids.includes("band_row"));
  assert.ok(!bandOnly.ids.includes("band_pull"));
  assert.equal(bandOnly.flags.missing_pull, true);

  const bandAnchored = planSessionV2(
    { environment: "home", equipment: ["band", "anchor", "high_anchor"], days: [0, 2, 4], min: 45, level: "Trung cấp" },
    "F1",
  );
  assert.ok(bandAnchored.ids.includes("band_row"));
  assert.equal(bandAnchored.flags.missing_pull, undefined);

  const cali = planSessionV2(
    { environment: "calisthenics", equipment: ["wall", "pullup_bar", "dip_bars", "low_bar"], days: [0, 2, 4], min: 45, level: "Trung cấp" },
    "U1",
  );
  assert.ok(cali.ids.some((id) => ["pull_up", "chin_up", "dip", "inverted_row", "pushup"].includes(id)));
});

test("V2 safety gates, beginner level, avoidMuscles primary+secondary, strict approval", () => {
  const special = planSessionV2({ specialCondition: true, min: 45 }, "F1");
  assert.equal(special.blocked, true);
  assert.equal(special.ids.length, 0);

  const pain = planSessionV2({ abnormalPain: true, min: 45 }, "F1");
  assert.equal(pain.blocked, true);

  const strict = filterExercises(lib.EXERCISES, { allowDraft: false }, lib.RULES, { strictApproval: true });
  assert.equal(strict.items.length, 0);

  const beg = filterExercises(lib.EXERCISES, { level: "Mới tập", environment: "gym" });
  assert.ok(beg.items.every((e) => e.difficulty === "beginner"));

  const noQuads = filterExercises(lib.EXERCISES, { avoidMuscles: ["quads"], environment: "gym" });
  assert.ok(
    noQuads.items.every(
      (e) => !e.primary_muscles.includes("quads") && !e.secondary_muscles.includes("quads"),
    ),
  );
});

test("V2 full body pull gap & time budgets 10..90 min + 60->30 compression", () => {
  const noEquip = planSessionV2(
    { environment: "home", equipment: ["wall"], days: [0, 2, 4], min: 45, level: "Trung cấp" },
    "F1",
  );
  assert.equal(noEquip.flags.missing_pull, true);

  for (let min of [10, 15, 30, 45, 60, 90]) {
    const s = planSessionV2(
      { environment: "gym", focus: "v_taper", days: [0, 1, 2, 4, 5], min, level: "Trung cấp" },
      "U1",
      [],
      { minutes: min },
    );
    assert.ok(s.seconds <= min * 60 && s.queue.length > 0, `budget ${min}m failed: ${s.seconds}`);
  }

  const s60 = planSessionV2(
    { environment: "gym", focus: "v_taper", days: [0, 1, 2, 4, 5], min: 60, level: "Trung cấp" },
    "U1",
    [],
    { minutes: 60 },
  );
  const s30 = planSessionV2(
    { environment: "gym", focus: "v_taper", days: [0, 1, 2, 4, 5], min: 30, level: "Trung cấp" },
    "U1",
    [],
    { minutes: 30 },
  );
  assert.ok(s30.seconds <= 1800);
  assert.ok(s30.deferredSets.length > 0);
  // Priority V-Taper muscles remain represented in 30m session
  assert.ok(s30.ids.some((id) => lib.BY_ID[id].primary_muscles.includes("side_delts")));
  assert.ok(s30.queue.length < s60.queue.length);
});

test("V2 V-Taper 5-day shoulder fatigue shift & replace candidates", () => {
  const normalW = planWeekV2({
    environment: "gym",
    focus: "v_taper",
    days: [0, 1, 2, 4, 5],
    min: 75,
    level: "Nâng cao",
    shoulderFatigued: false,
  });
  const satNormal = normalW.days[5];
  assert.ok(satNormal.ids.includes("cable_lateral"));

  const fatiguedW = planWeekV2({
    environment: "gym",
    focus: "v_taper",
    days: [0, 1, 2, 4, 5],
    min: 75,
    level: "Nâng cao",
    shoulderFatigued: true,
  });
  assert.ok(!fatiguedW.days[5].ids.includes("cable_lateral"));
  assert.ok(fatiguedW.days[2].ids.includes("cable_lateral"));

  const cands = replaceCandidatesV2("lateral", { ids: ["lateral"], counts: { lateral: 3 }, targetReps: { lateral: 12 }, rests: { lateral: 60 }, seconds: 600 }, { environment: "gym", min: 45 });
  assert.ok(cands.some((c) => c.id === "cable_lateral"));
});

test("V2 Double Progression & Coach Review", () => {
  const missingRir = doubleProgressionV2("incline_press", [
    { key: "2026-12-10", status: "completed", results: [{ exerciseId: "incline_press", kg: 20, reps: 12 }] },
  ]);
  assert.equal(missingRir.state, "hold");

  const oneSession = doubleProgressionV2("incline_press", [
    {
      key: "2026-12-10",
      status: "completed",
      results: [
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
      ],
    },
  ]);
  assert.equal(oneSession.state, "confirm");

  const twoSessions = doubleProgressionV2("incline_press", [
    {
      key: "2026-12-08",
      status: "completed",
      results: [
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
      ],
    },
    {
      key: "2026-12-12",
      status: "completed",
      results: [
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
        { exerciseId: "incline_press", kg: 20, reps: 12, rir: 2 },
      ],
    },
  ]);
  assert.equal(twoSessions.state, "consider_increase");
  assert.equal(twoSessions.suggestedKg, 22);
  assert.equal(twoSessions.autoIncrease, false);

  assert.equal(doubleProgressionV2("incline_press", [], { pain: true }).state, "stop");
  assert.equal(doubleProgressionV2("plank", []).state, "not_applicable");

  const log1 = {
    id: "l1",
    key: "2026-12-10",
    status: "completed",
    queue: ["incline_press", "incline_press"],
    results: [
      { exerciseId: "incline_press", kg: 20, reps: 10, rir: 2 },
      { exerciseId: "incline_press", kg: 20, reps: 10, rir: 2 },
    ],
  };
  const log2 = {
    id: "l2",
    key: "2026-12-14",
    status: "completed",
    queue: ["incline_press", "incline_press", "cable_lateral", "cable_lateral"],
    results: [
      { exerciseId: "incline_press", kg: 20, reps: 11, rir: 2 },
      { exerciseId: "incline_press", kg: 20, reps: 11, rir: 2 },
      { exerciseId: "cable_lateral", kg: 7.5, reps: 15, rir: 2 },
    ],
  };
  const rev = coachSessionReviewV2(log2, { environment: "gym", focus: "v_taper", days: [0, 1, 2, 4, 5], min: 60 }, [log1, log2]);
  assert.equal(rev.setsDone, 3);
  assert.equal(rev.setsPlanned, 4);
  assert.ok(rev.deltas[0].text.includes("tăng 2 reps"));
});

test("V2 Daily Check-in & Streak calculation", () => {
  const { computeStreakV2 } = require("../src/engine");
  const st0 = computeStreakV2({ checkins: [], logs: [] }, "2026-12-15");
  assert.equal(st0.streak, 0);
  assert.equal(st0.checkedToday, false);

  // Yesterday + day-before-yesterday checked, today not yet checked -> streak preserved at 2
  const stPending = computeStreakV2(
    {
      checkins: ["2026-12-13"],
      logs: [{ key: "2026-12-14", status: "completed", count: 10 }],
    },
    "2026-12-15",
  );
  assert.equal(stPending.streak, 2);
  assert.equal(stPending.checkedToday, false);

  // Today also checked -> streak becomes 3, best = 3
  const stChecked = computeStreakV2(
    {
      checkins: ["2026-12-10", "2026-12-13", "2026-12-15"],
      logs: [{ key: "2026-12-14", status: "completed", count: 10 }],
    },
    "2026-12-15",
  );
  assert.equal(stChecked.streak, 3);
  assert.equal(stChecked.best, 3);
  assert.equal(stChecked.checkedToday, true);
  assert.equal(stChecked.last7.length, 7);
});

test("M2 planSessionForDateV2 & diffSessionPlansV2 unified preview/commit parity & insufficient time", () => {
  const { planSessionForDateV2, diffSessionPlansV2 } = require("../src/engine");
  const prof = {
    environment: "gym",
    days: [0, 1, 2, 4, 5],
    min: 45,
    level: "Trung cấp",
  };
  const dateStr = "2026-12-16"; // Wednesday (weekday=2, active day)
  const base = planSessionForDateV2(prof, dateStr, [], { overrideMins: 45 });
  const preview30 = planSessionForDateV2(prof, dateStr, [], { overrideMins: 30 });
  const commit30 = planSessionForDateV2(prof, dateStr, [], { overrideMins: 30 });

  assert.equal(preview30.insufficientTime, false);
  assert.deepEqual(preview30.ids, commit30.ids);
  assert.deepEqual(preview30.work, commit30.work);
  assert.equal(preview30.seconds, commit30.seconds);
  assert.ok(preview30.seconds <= 30 * 60);

  const diff = diffSessionPlansV2(base, preview30);
  assert.equal(diff.baseCount, base.ids.length);
  assert.equal(diff.draftCount, preview30.ids.length);
  assert.equal(diff.kept.length, preview30.ids.length);
  assert.ok(typeof diff.summaryText === "string" && diff.summaryText.length > 0);

  // Insufficient time (< 10 min)
  const tooShort = planSessionForDateV2(prof, dateStr, [], { overrideMins: 5 });
  assert.equal(tooShort.insufficientTime, true);
  assert.ok(tooShort.insufficientReason.includes("5 phút"));
});

test("M2 computeElapsedMs single-clock math (running, minimized, paused, resumed)", () => {
  const { computeElapsedMs } = require("../src/engine");
  const t0 = 1_700_000_000_000;

  // Running & minimized (pausedAt = 0): advances with nowMs
  const running = { start: t0, pausedAt: 0, pausedMs: 0 };
  assert.equal(computeElapsedMs(running, t0 + 45_000), 45_000);
  assert.equal(computeElapsedMs(running, t0 + 90_000), 90_000);

  // Paused at t0 + 60s: stays frozen at 60s even 20s later
  const paused = { start: t0, pausedAt: t0 + 60_000, pausedMs: 0 };
  assert.equal(computeElapsedMs(paused, t0 + 80_000), 60_000);
  assert.equal(computeElapsedMs(paused, t0 + 120_000), 60_000);

  // Legacy `paused` field fallback
  const legacyPaused = { start: t0, paused: t0 + 30_000, pausedMs: 5_000 };
  assert.equal(computeElapsedMs(legacyPaused, t0 + 100_000), 25_000);

  // Resumed after 20s pause (pausedMs = 20_000, pausedAt = 0)
  const resumed = { start: t0, pausedAt: 0, pausedMs: 20_000 };
  assert.equal(computeElapsedMs(resumed, t0 + 90_000), 70_000);

  // Guard against missing/null session
  assert.equal(computeElapsedMs(null, t0), 0);
});

test("M3 cloneMealItemsForCopy immutability, unique IDs, batchId, portion scaling & null macros", () => {
  const { cloneMealItemsForCopy, sumMealSelection } = require("../src/engine");
  const sourceItems = [
    {
      id: "src_1",
      key: "2026-12-15",
      meal: "Trưa",
      name: "Ức gà",
      g: 100,
      value: 250,
      p: 30,
      c: 0,
      f: 5,
      base: { value: 250, p: 30, c: 0, f: 5 },
    },
    {
      id: "src_2",
      key: "2026-12-15",
      meal: "Trưa",
      name: "Cơm trắng",
      g: 100,
      value: 150,
      p: 3,
      c: 32,
      f: 0.5,
      base: { value: 150, p: 3, c: 32, f: 0.5 },
    },
    {
      id: "src_3",
      key: "2026-12-15",
      meal: "Trưa",
      name: "Trà sữa (chưa rõ macro)",
      g: 100,
      value: 120,
      p: null,
      c: null,
      f: null,
      base: { value: 120, p: null, c: null, f: null },
    },
  ];
  const snapshot = JSON.stringify(sourceItems);

  // 1) Select 250 + 150 = 400 kcal, exclude 120 kcal
  const batchId = "batch_test_1";
  const cloned = cloneMealItemsForCopy(
    sourceItems,
    ["src_1", "src_2"],
    {},
    { targetDate: "2026-12-16", targetMeal: "Trưa", batchId },
  );
  assert.equal(cloned.length, 2);
  assert.equal(JSON.stringify(sourceItems), snapshot, "sourceItems must not be mutated");
  assert.notEqual(cloned[0].id, "src_1");
  assert.notEqual(cloned[1].id, "src_2");
  assert.notEqual(cloned[0].id, cloned[1].id);
  assert.equal(cloned[0].batchId, batchId);
  assert.equal(cloned[1].batchId, batchId);
  assert.equal(sumMealSelection(cloned).kcal, 400);

  // 2) Portion override scaling (100g -> 150g => 250 -> 375 kcal, 30g P -> 45g P)
  const scaled = cloneMealItemsForCopy(
    sourceItems,
    ["src_1"],
    { src_1: 150 },
    "batch_scale",
  );
  assert.equal(scaled[0].g, 150);
  assert.equal(scaled[0].value, 375);
  assert.equal(scaled[0].p, 45);
  assert.equal(scaled[0].batchId, "batch_scale");

  // 3) Missing macros preserved as null (never coerced to 0)
  const missingMacroClone = cloneMealItemsForCopy(
    sourceItems,
    ["src_3"],
    { src_3: 200 },
    "batch_null",
  );
  assert.equal(missingMacroClone[0].value, 240);
  assert.equal(missingMacroClone[0].p, null);
  assert.equal(missingMacroClone[0].c, null);
  assert.equal(missingMacroClone[0].f, null);
  assert.equal(sumMealSelection(missingMacroClone).hasMissingMacros, true);
});

test("M3 removeBatchFromList surgical undo preserves pre-existing target and source items", () => {
  const { cloneMealItemsForCopy, removeBatchFromList, total } = require("../src/engine");
  const sourceDay = [
    { id: "y1", key: "2026-12-15", meal: "Trưa", name: "Ức gà", g: 100, value: 250, p: 30, c: 0, f: 5 },
    { id: "y2", key: "2026-12-15", meal: "Trưa", name: "Cơm", g: 100, value: 150, p: 3, c: 32, f: 0.5 },
  ];
  const preExistingToday = [
    { id: "t1", key: "2026-12-16", meal: "Trưa", name: "Trứng luộc", g: 60, value: 100, p: 8, c: 1, f: 7 },
  ];

  const batchId = "batch_undo_1";
  const copied = cloneMealItemsForCopy(sourceDay, ["y1", "y2"], {}, {
    targetDate: "2026-12-16",
    targetMeal: "Trưa",
    batchId,
  });
  const foodLog = [...sourceDay, ...preExistingToday, ...copied];

  const todayBeforeUndo = foodLog.filter((f) => f.key === "2026-12-16");
  assert.equal(total(todayBeforeUndo, "value"), 500);

  const { remaining, removedCount } = removeBatchFromList(foodLog, batchId);
  assert.equal(removedCount, 2);

  const todayAfterUndo = remaining.filter((f) => f.key === "2026-12-16");
  const yesterdayAfterUndo = remaining.filter((f) => f.key === "2026-12-15");
  assert.equal(total(todayAfterUndo, "value"), 100, "Pre-existing 100 kcal must remain intact");
  assert.equal(yesterdayAfterUndo.length, 2, "Source day items must remain untouched");
});

test("Tier 5 hardening: planSessionForDateV2 & normalizeProfileV2 handle null profile, out-of-range/float/NaN overrideMins", () => {
  const { planSessionForDateV2, normalizeProfileV2 } = require("../src/engine");
  const normNull = normalizeProfileV2(null);
  assert.ok(normNull && typeof normNull === "object");

  const prof = { goal: "Tăng cơ", gear: "Gym", level: "Trung cấp", days: 4, min: 45 };
  const overMax = planSessionForDateV2(prof, "2026-12-16", [], { overrideMins: 95 });
  assert.equal(overMax.requestedMinutes, 90);
  assert.ok(!overMax.blocked);

  const floatMin = planSessionForDateV2(prof, "2026-12-16", [], { overrideMins: 30.5 });
  assert.equal(floatMin.requestedMinutes, 31);

  const nanMin = planSessionForDateV2(prof, "2026-12-16", [], { overrideMins: NaN });
  assert.equal(nanMin.insufficientTime, true);
  assert.ok(!nanMin.insufficientReason.includes("NaN"), "Must never leak NaN into insufficientReason");

  const nullProf = planSessionForDateV2(null, "2026-12-16", [], { overrideMins: 30 });
  assert.equal(nullProf.requestedMinutes, 30);
});

test("Tier 5 hardening: computeElapsedMs handles invalid start and supports startedAt fallback", () => {
  const { computeElapsedMs } = require("../src/engine");
  const t0 = 1700000000000;
  assert.equal(computeElapsedMs({ start: "invalid", pausedAt: 0, pausedMs: 0 }, t0 + 10000), 0);
  assert.equal(computeElapsedMs({ startedAt: t0, pausedAt: 0, pausedMs: 0 }, t0 + 10000), 10000);
  assert.equal(computeElapsedMs({ startedAt: t0, pausedAt: t0 + 4000, pausedMs: 1000 }, t0 + 20000), 3000);
  assert.equal(computeElapsedMs(null, t0), 0);
});

test("Tier 5 hardening: sumMealSelection treats empty-string macros as missing (null)", () => {
  const { sumMealSelection } = require("../src/engine");
  const res = sumMealSelection([{ value: 120, p: "", c: "  ", f: "" }]);
  assert.equal(res.kcal, 120);
  assert.equal(res.p, null);
  assert.equal(res.c, null);
  assert.equal(res.f, null);
  assert.equal(res.hasMissingMacros, true);
});

test("Tier 5 hardening: store.js restore() survives corrupted payloads, missing arrays, ISO dates, negative V1 sets, and null log entries", () => {
  const fs = require("node:fs");
  const vm = require("node:vm");
  const storeCode = fs.readFileSync(require("node:path").join(__dirname, "../src/store.js"), "utf8");

  function runRestore(rawV2, rawV1) {
    const ls = {};
    if (rawV2 !== undefined) ls.betterLabV2 = rawV2;
    if (rawV1 !== undefined) ls.betterLab = rawV1;
    const ctx = {
      localStorage: ls,
      dateKey: (offset, d) => (d ? d.toISOString().slice(0, 10) : "2026-12-16"),
    };
    vm.createContext(ctx);
    vm.runInContext(storeCode, ctx);
    const s = {};
    ctx.restore(s);
    return s;
  }

  // 1) Valid JSON primitive "123"
  const s1 = runRestore("123");
  assert.equal(s1.readError, true);
  assert.ok(Array.isArray(s1.weights) && Array.isArray(s1.logs) && Array.isArray(s1.food));

  // 2) Partial V1 state missing weights/logs/food arrays
  const s2 = runRestore('{"profile":{}}');
  assert.equal(s2.version, 2);
  assert.ok(Array.isArray(s2.weights) && Array.isArray(s2.logs) && Array.isArray(s2.food));

  // 3) V1 ISO date without "/" + negative active.sets
  const s3 = runRestore(
    JSON.stringify({
      weights: [{ date: "2026-12-15", value: 70 }],
      active: { start: 1700000000000, ids: ["pushup"], sets: -1 },
    }),
  );
  assert.equal(s3.weights[0].key, "2026-12-15");
  assert.deepEqual([...s3.active.queue], ["pushup"]);

  // 4) null entries in foodLog & weightLog
  const s4 = runRestore(
    JSON.stringify({
      version: 2,
      foodLog: [null, { name: "A", kcal: 100 }],
      weightLog: [null, { date: "2026-12-15", weight: 68 }],
    }),
  );
  assert.equal(s4.food.length, 1);
  assert.equal(s4.food[0].value, 100);
  assert.equal(s4.weights.length, 1);
  assert.equal(s4.weights[0].value, 68);
});




