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
  if (!date) return "";
  let [d, m, y] = date.split("/");
  return y + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
}
function restore(s) {
  let data = repo.read();
  Object.assign(
    s,
    { plans: [], drinks: [], advice: [], flags: {}, waist: [], checkins: [] },
    data,
  );
  if (!data) {
    s.readError = true;
    return;
  }
  if (!s.version) {
    for (let r of [...s.weights, ...s.logs, ...s.food]) r.key = legacy(r.date);
    if (s.water && s.date)
      s.drinks.push({
        id: "legacy",
        localDate: legacy(s.date),
        amountMl: s.water,
      });
    if (s.active) {
      let a = s.active;
      Object.assign(a, {
        id: "legacy",
        kind: "Buổi V1",
        key: dateKey(0, new Date(a.start)),
        queue: a.ids.flatMap((i) => Array(a.sets).fill(i)),
        results: [],
        rests: {},
        status: "in_progress",
      });
    }
    s.version = 2;
  }
}
