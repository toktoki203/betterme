const BM_ATTENDANCE = (() => {
  const day = 86400000;
  function ordinal(k) {
    if (typeof k !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return null;
    const value = Date.parse(k + "T00:00:00Z");
    return Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === k ? value / day : null;
  }
  const key = (n) => new Date(n * day).toISOString().slice(0, 10);
  const isTraining = (entry) => entry?.status === "completed" &&
    ((Number.isInteger(entry.count) && entry.count > 0) || (Array.isArray(entry.results) && entry.results.length > 0));
  function summarize(today, checkins, logs) {
    const now = ordinal(today);
    const valid = (k) => ordinal(k) !== null && ordinal(k) <= now;
    if (now === null) return { current: 0, best: 0, unique: 0, weekTrained: 0, weeks: [], today: "" };
    const manual = new Set((Array.isArray(checkins) ? checkins : []).filter(valid));
    const trained = new Set((Array.isArray(logs) ? logs : []).filter(isTraining)
      .map((x) => ordinal(x.attendanceDate) !== null ? x.attendanceDate : x.key).filter(valid));
    const all = new Set([...manual, ...trained]);
    let current = 0, best = 0, run = 0, prev = -Infinity;
    for (const n of [...all].map(ordinal).sort((a,b)=>a-b)) {
      run = n === prev + 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = n;
    }
    let n = all.has(today) ? now : now - 1;
    while (all.has(key(n))) { current++; n--; }
    const start = now - (new Date(now * day).getUTCDay() + 6) % 7;
    const status = k => trained.has(k) ? "trained" : manual.has(k) ? "checked" : "";
    const weeks = Array.from({length:7},(_,i)=>{
      const k=key(start+i);
      return {key:k,status:status(k),future:start+i>now};
    });
    return {current,best,unique:all.size,weekTrained:weeks.filter(x=>x.status==="trained").length,weeks,today:status(today)};
  }
  function mark(today, list, logs) {
    if (ordinal(today) === null || summarize(today,list,logs).today) return null;
    return [...(Array.isArray(list)?list:[]),today];
  }
  return {isTraining,summarize,mark};
})();
if (typeof module !== "undefined") module.exports = BM_ATTENDANCE;
