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
