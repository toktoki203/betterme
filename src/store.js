const repo = {
  read() {
    try {
      return JSON.parse(
        localStorage.betterLabV2 || localStorage.betterLab || "{}",
      );
    } catch {
      return null;
    }
  },
  write(data) {
    try {
      localStorage.betterLabV2 = JSON.stringify(data);
      return true;
    } catch {
      return false;
    }
  },
};
function legacy(date) {
  if (!date || typeof date !== "string") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  let parts = date.split("/");
  if (parts.length !== 3) return "";
  let [d, m, y] = parts;
  if (!d || !m || !y) return "";
  return y + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
}
function restore(s) {
  let data = repo.read();
  const isPlainObj = data && typeof data === "object" && !Array.isArray(data);
  Object.assign(
    s,
    {
      plans: [],
      drinks: [],
      advice: [],
      flags: {},
      waist: [],
      checkins: [],
      planExceptions: {},
      weights: [],
      logs: [],
      food: [],
    },
    isPlainObj ? data : {},
  );
  if (!Array.isArray(s.weights)) s.weights = [];
  if (!Array.isArray(s.logs)) s.logs = [];
  if (!Array.isArray(s.food)) s.food = [];
  if (!s.planExceptions || typeof s.planExceptions !== "object") {
    s.planExceptions = {};
  }
  if (!isPlainObj) {
    s.readError = true;
    return;
  }
  if (Array.isArray(s.foodLog) && s.foodLog.length && (!Array.isArray(s.food) || !s.food.length)) {
    const mealMap = { "Bữa sáng": "Sáng", "Bữa trưa": "Trưa", "Bữa tối": "Tối", "Bữa phụ": "Phụ" };
    s.food = s.foodLog
      .filter((item) => item && typeof item === "object")
      .map((item, idx) => {
        const val = item.value ?? item.kcal ?? 0;
        const g = item.g ?? item.grams ?? 100;
        const p = item.p !== undefined ? item.p : item.protein !== undefined ? item.protein : null;
        const c = item.c !== undefined ? item.c : item.carbs !== undefined ? item.carbs : null;
        const f = item.f !== undefined ? item.f : item.fat !== undefined ? item.fat : null;
        return {
          ...item,
          id: item.id || `food_${idx + 1}`,
          key: item.key || item.date || "",
          meal: mealMap[item.meal] || item.meal || "Trưa",
          g,
          value: val,
          p,
          c,
          f,
          base: item.base || { value: val, p, c, f },
        };
      });
  }
  if (Array.isArray(s.weightLog) && s.weightLog.length && (!Array.isArray(s.weights) || !s.weights.length)) {
    s.weights = s.weightLog
      .filter((e) => e && typeof e === "object")
      .map((e) => ({
        ...e,
        key: e.key || e.date || "",
        value: e.value ?? e.weight ?? e.kg ?? 0,
      }));
  }
  if (s.active && typeof s.active === "object") {
    const a = s.active;
    if (!Array.isArray(a.ids)) a.ids = [];
    if (!Array.isArray(a.queue)) a.queue = a.ids.length ? [...a.ids] : [];
    if (!Array.isArray(a.results)) a.results = [];
    if (!a.rests || typeof a.rests !== "object") a.rests = {};
    if (!a.counts || typeof a.counts !== "object") a.counts = {};
    if (!a.start) a.start = a.startedAt || Date.now();
    if (!a.status) a.status = "in_progress";
  }
  if (!s.version) {
    for (let r of [...s.weights, ...s.logs, ...s.food]) {
      if (r && typeof r === "object") r.key = legacy(r.date || r.key);
    }
    if (s.water && s.date)
      s.drinks.push({
        id: "legacy",
        localDate: legacy(s.date),
        amountMl: s.water,
      });
    if (s.active && typeof s.active === "object") {
      let a = s.active;
      const safeSets = Math.max(1, Math.min(20, Math.floor(Number(a.sets) || 1)));
      Object.assign(a, {
        id: "legacy",
        kind: "Buổi V1",
        key: dateKey(0, new Date(a.start)),
        queue: a.ids.flatMap((i) => Array(safeSets).fill(i)),
        results: [],
        rests: {},
        status: "in_progress",
      });
    }
    s.version = 2;
  }
}

function planExceptionKey(dateStr, basePlanId = "initial") {
  return `${dateStr}::${basePlanId || "initial"}`;
}

function getPlanException(s, dateStr, basePlanId = "initial") {
  return s?.planExceptions?.[planExceptionKey(dateStr, basePlanId)] || null;
}

function setPlanException(s, dateStr, basePlanId = "initial", mins) {
  if (!s) return null;
  s.planExceptions ??= {};
  const key = planExceptionKey(dateStr, basePlanId);
  s.planExceptions[key] = {
    mins: Number(mins),
    date: dateStr,
    basePlanId: basePlanId || "initial",
    updatedAt: Date.now(),
  };
  return s.planExceptions[key];
}

function clearPlanException(s, dateStr, basePlanId = "initial") {
  if (!s?.planExceptions) return;
  delete s.planExceptions[planExceptionKey(dateStr, basePlanId)];
}

function removeBatch(s, batchId) {
  if (!s || !Array.isArray(s.food) || !batchId) return 0;
  const before = s.food.length;
  s.food = s.food.filter((item) => !item || item.batchId !== batchId);
  return before - s.food.length;
}
