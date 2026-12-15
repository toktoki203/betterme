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


