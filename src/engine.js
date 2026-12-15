function dateKey(offset = 0, now = new Date()) {
  let dt = new Date(now);
  dt.setHours(12, 0, 0, 0);
  dt.setDate(dt.getDate() + offset);
  return [dt.getFullYear(), dt.getMonth() + 1, dt.getDate()]
    .map((x) => String(x).padStart(2, "0"))
    .join("-");
}
const weekday = (k) => (new Date(k + "T12:00").getDay() + 6) % 7;
function estimate({ age, cm, kg, sex, pal, special }) {
  if (
    special ||
    !(
      age >= 19 &&
      age <= 78 &&
      cm >= 100 &&
      cm <= 250 &&
      kg >= 30 &&
      kg <= 350 &&
      ["m", "f"].includes(sex) &&
      [1.2, 1.375, 1.55, 1.725].includes(+pal)
    )
  )
    return null;
  let ree = 10 * kg + 6.25 * cm - 5 * age + (sex === "m" ? 5 : -161);
  return ree > 0
    ? {
        bmi: +(kg / (cm / 100) ** 2).toFixed(1),
        ree: Math.round(ree),
        tdee: Math.round(ree * pal),
      }
    : null;
}
function portion(item, g) {
  if (!(g > 0 && g <= 5000)) throw Error("gram");
  let out = {};
  for (let k of ["p", "c", "f", "value"]) {
    let v = item[k];
    if (k === "value" && (v === "" || v == null))
      v = 4 * item.p + 4 * item.c + 9 * item.f;
    if (v === "" || !Number.isFinite(+v) || +v < 0) throw Error(k);
    out[k] = (v * g) / 100;
  }
  return out;
}
function average(records, key) {
  let from = dateKey(-6, new Date(key + "T12:00")),
    a = records.filter((r) => r.key >= from && r.key <= key && r.value > 0);
  return a.length ? a.reduce((s, r) => s + r.value, 0) / a.length : null;
}
function coach(p, foods, tired, active) {
  if (tired)
    return [
      "W04",
      "Bạn đã báo mệt. Có thể tạm nghỉ hoặc chọn buổi ngắn hơn.",
      active ? "Xem buổi tập" : "Xem lại lịch",
      active ? "start()" : "config()",
    ];
  if (!foods.length)
    return [
      "N01",
      "Chưa ghi bữa ăn nào hôm nay. Bắt đầu với món vừa ăn.",
      "Ghi bữa ăn",
      "add(false)",
    ];
  if (p.protein && foods.every((f) => Number.isFinite(f.p))) {
    let gap = p.protein - foods.reduce((s, x) => s + x.p, 0);
    if (gap > 0.05)
      return [
        "N02",
        "Còn " + Number(gap.toFixed(1)) + " g protein so với mục tiêu bạn đặt.",
        "Xem món đã lưu",
        "go(2)",
      ];
  }
  return [
    "S01",
    "Xem lại các buổi đã ghi trước khi điều chỉnh kế hoạch.",
    "Xem tiến độ",
    "go(3)",
  ];
}
if (typeof module !== "undefined")
  module.exports = { estimate, portion, routine, average, coach, dateKey };
const catalog = [
  ["Ép ngực đứng", "Ngực", "push", 35],
  ["Nâng tay ngang", "Vai", "raise", 35],
  ["Cuốn tay trước", "Tay trước", "curl", 40],
  ["Gập bụng đứng", "Bụng", "core", 30],
  ["Squat", "Đùi trước", "squat", 45],
  ["Nhón gót", "Bắp chân", "calf", 35],
  ["Kéo tạ đơn", "Lưng", "pull", 50, true],
  ["Gập hông", "Đùi sau", "hinge", 40],
  ["Kéo khuỷu tay chữ W", "Lưng", "pull", 35],
  ["Squat ôm tạ", "Đùi trước", "squat", 50, true],
  ["Plank", "Bụng", "core", 30],
  ["Duỗi hông đứng", "Mông", "extension", 35],
].map(([name, muscle, pattern, seconds, weight = false], id) => ({
  id,
  name,
  muscle,
  pattern,
  seconds,
  weight,
  logging: id === 10 ? "seconds" : weight ? "weight" : "reps",
  equipment: weight ? "Tạ đơn" : "Không cần tạ",
  source: "BetterMe Lab",
}));
function routine(p, key, history = []) {
  if (!Number.isInteger(p.min) || p.min < 10 || p.min > 90)
    throw RangeError("minutes");
  const slot = p.days.indexOf(weekday(key)),
    upper = ["push", "pull", "raise", "curl", "core"],
    lower = ["squat", "hinge", "extension", "calf", "core"];
  let split = p.days.length >= 4,
    kind =
      slot < 0
        ? "Nghỉ"
        : split
          ? slot % 2
            ? "Thân dưới"
            : "Thân trên"
          : "Toàn thân";
  let order =
    slot < 0
      ? []
      : split
        ? slot % 2
          ? lower
          : upper
        : ["squat", "pull", "push", "hinge", "core", "raise", "calf", "curl"];
  const prev =
    history.filter((h) => h.key < key && h.status === "completed").at(-1)
      ?.ids || [];
  const eligible = catalog.filter(
    (e) => (!e.weight || p.gear === "Tạ đơn") && !p.avoid.includes(e.id),
  );
  const rank = (e) =>
    Number(e.weight) * (p.goal === "Tăng cơ" || p.goal === "Sức mạnh" ? 4 : 1) -
    Number(prev.includes(e.id)) * 2 +
    Number(e.id === 10 && p.goal === "Thể lực");
  let pool = order
    .map(
      (pattern) =>
        eligible
          .filter((e) => e.pattern === pattern)
          .sort((a, b) => rank(b) - rank(a))[0],
    )
    .filter(Boolean);
  let cap = p.level === "Mới tập" ? 2 : p.level === "Trung cấp" ? 3 : 4;
  let base = p.min < 20 ? 180 : 420,
    used = base,
    ids = [],
    counts = {},
    rests = {};
  function insert(e) {
    let rest = p.rest || (e.weight ? 90 : 45),
      cost = e.seconds + (ids.length ? rest : 0) + (counts[e.id] ? 0 : 30);
    if (used + cost > 60 * p.min) return false;
    if (!counts[e.id]) ids.push(e.id);
    counts[e.id] = (counts[e.id] || 0) + 1;
    rests[e.id] = rest;
    used += cost;
    return true;
  }
  for (let r = 0; r < cap; r++)
    for (let e of pool.slice(0, r === 0 ? 4 : 6))
      if (r === 0 || counts[e.id]) insert(e);
  for (let e of pool.slice(4, 6))
    for (let r = 0; r < cap; r++) if (!insert(e)) break;
  let queue = ids.flatMap((i) => Array(counts[i]).fill(i));
  return {
    kind,
    ids,
    queue,
    rests,
    seconds: queue.length ? used : 0,
    base,
    counts,
  };
}
function total(rows, k) {
  return rows.some((r) => !Number.isFinite(r[k]))
    ? null
    : rows.reduce((a, r) => a + r[k], 0);
}
function waterOn(rows, key) {
  return rows
    .filter((r) => r.localDate === key)
    .reduce((s, r) => s + r.amountMl, 0);
}
function volume(rows) {
  return rows.reduce((s, r) => s + (r.kg || 0) * (r.reps || 0), 0);
}
if (typeof module !== "undefined")
  Object.assign(module.exports, { catalog, routine, total, waterOn, volume });
