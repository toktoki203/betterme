const LIB =
  typeof BM_LIB !== "undefined"
    ? BM_LIB
    : typeof require === "function"
      ? require("./library.js")
      : null;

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

/* ==================== V2 Adaptive Engine ==================== */

function normalizeProfileV2(p = {}) {
  p = p && typeof p === "object" ? p : {};
  const lib = LIB || {};
  const rules = lib.RULES || {};
  const levelMap = {
    "Mới tập": "beginner",
    beginner: "beginner",
    "Trung cấp": "intermediate",
    intermediate: "intermediate",
    "Nâng cao": "advanced",
    advanced: "advanced",
  };
  const goalKey =
    (lib.GOAL_MAP_V1_TO_V2 && lib.GOAL_MAP_V1_TO_V2[p.goal]) ||
    (lib.GOALS_VI && lib.GOALS_VI[p.goal] ? p.goal : null) ||
    p.goalKey ||
    "hypertrophy";

  let environment = p.environment;
  if (!environment) {
    if (p.gear === "Calisthenics") environment = "calisthenics";
    else if (p.gear === "Gym & Máy" || p.gear === "Gym") environment = "gym";
    else environment = "home";
  }

  let equipment;
  if (Array.isArray(p.equipment)) {
    equipment = [...p.equipment];
  } else if (environment === "gym") {
    equipment = [...(lib.ENVIRONMENTS?.gym?.default_equipment || [])];
  } else if (environment === "calisthenics") {
    equipment = [...(lib.ENVIRONMENTS?.calisthenics?.default_equipment || [])];
  } else {
    equipment = p.gear === "Tạ đơn" ? ["wall", "chair", "db"] : ["wall", "chair"];
  }

  const focus =
    p.focus && lib.FOCUS_PRESETS?.[p.focus] ? p.focus : "balanced";
  const maxCustom = rules.focus?.custom_max || 3;
  const customMuscles = Array.isArray(p.customMuscles)
    ? p.customMuscles.slice(0, maxCustom)
    : [];
  const priorityMuscles =
    focus === "custom"
      ? customMuscles
      : [...(lib.FOCUS_PRESETS?.[focus]?.muscles || [])];

  const legacyMap = lib.LEGACY_MAP || {};
  const avoidIds = (p.avoidIds || p.avoid || [])
    .map((x) => (typeof x === "number" ? legacyMap[x] : x))
    .filter((x) => typeof x === "string");

  return {
    ...p,
    min: Number.isInteger(p.min) ? p.min : Number(p.min) || 45,
    days: Array.isArray(p.days) && p.days.length ? [...p.days] : [0, 2, 4],
    goalKey,
    environment,
    equipment,
    equipmentSet: new Set(equipment),
    focus,
    customMuscles,
    priorityMuscles,
    split: p.split || "auto",
    difficulty: levelMap[p.level] || "intermediate",
    avoidIds,
    avoidPatterns: Array.isArray(p.avoidPatterns) ? p.avoidPatterns : [],
    avoidMuscles: Array.isArray(p.avoidMuscles) ? p.avoidMuscles : [],
    specialCondition: !!p.specialCondition,
    abnormalPain: !!p.abnormalPain,
    tired: !!p.tired,
    shoulderFatigued: !!p.shoulderFatigued,
    allowDraft: p.allowDraft !== false,
  };
}

function filterExercises(db, profile, rules = LIB?.RULES, opts = {}) {
  const np = normalizeProfileV2(profile);
  if (np.specialCondition) {
    return {
      blocked: true,
      reasonCode: "special_condition",
      reason:
        "Hồ sơ có lưu ý đặc biệt (chấn thương, thai kỳ hoặc hạn chế vận động chưa đánh giá). Hệ thống chỉ mở Thư viện và Nhật ký, không tự kê lịch.",
      items: [],
      profile: np,
    };
  }
  if (np.abnormalPain) {
    return {
      blocked: true,
      reasonCode: "abnormal_pain",
      reason:
        "Bạn đang báo đau bất thường. Hãy dừng động tác gây đau, không tăng tải và cân nhắc tham khảo chuyên gia trước khi tiếp tục.",
      items: [],
      profile: np,
    };
  }

  const strictApproval =
    opts.strictApproval !== undefined ? opts.strictApproval : !np.allowDraft;
  const allowDiff =
    np.difficulty === "beginner"
      ? new Set(["beginner"])
      : np.difficulty === "intermediate"
        ? new Set(["beginner", "intermediate"])
        : new Set(["beginner", "intermediate", "advanced"]);

  const items = db.filter((e) => {
    if (strictApproval && e.review_status !== "approved") return false;
    if (!allowDiff.has(e.difficulty)) return false;
    if (!e.equipment_all.every((eq) => np.equipmentSet.has(eq))) return false;
    if (np.avoidIds.includes(e.id)) return false;
    if (np.avoidPatterns.includes(e.movement_pattern)) return false;
    if (
      np.avoidMuscles.some(
        (m) =>
          e.primary_muscles.includes(m) || e.secondary_muscles.includes(m),
      )
    )
      return false;
    return true;
  });

  return { blocked: false, reasonCode: null, reason: null, items, profile: np };
}

function scoreExerciseV2(e, np, recentIds = [], favIds = []) {
  let score = 0;
  for (let m of e.primary_muscles) {
    if (np.priorityMuscles.includes(m)) score += 12;
  }
  for (let m of e.secondary_muscles) {
    if (np.priorityMuscles.includes(m)) score += 4;
  }

  const gymTools = new Set([
    "cable",
    "pulldown",
    "row_station",
    "pec_deck",
    "chest_machine",
    "shoulder_machine",
    "leg_press",
    "hack_squat",
    "leg_curl",
    "leg_extension",
    "incline_bench",
    "db",
  ]);
  const caliIds = new Set([
    "pull_up",
    "chin_up",
    "dip",
    "pike_pushup",
    "diamond_pushup",
    "inverted_row",
    "hanging_knee_raise",
    "pushup",
    "squat",
    "split_squat",
    "reverse_lunge",
    "plank",
  ]);
  const homeTools = new Set([
    "wall",
    "chair",
    "db",
    "bench",
    "band",
    "anchor",
    "high_anchor",
    "pullup_bar",
    "low_bar",
  ]);

  if (np.environment === "gym") {
    if (e.equipment_all.some((eq) => gymTools.has(eq))) score += 8;
    if (e.id === "wall_push" || e.id === "chair_squat") score -= 4;
  } else if (np.environment === "calisthenics") {
    if (caliIds.has(e.id)) score += 10;
    if (e.equipment_all.length === 0) score += 4;
    if (e.equipment_all.some((eq) => gymTools.has(eq) && eq !== "db")) score -= 6;
  } else {
    if (e.equipment_all.every((eq) => homeTools.has(eq))) score += 7;
    if (e.equipment_all.includes("db")) score += 2;
  }

  if (np.goalKey === "hypertrophy" || np.goalKey === "recomposition") {
    if (e.logging_type === "kg_reps") score += 3;
    if (e.exercise_type === "main") score += 2;
  } else if (np.goalKey === "strength") {
    if (e.exercise_type === "main") score += 4;
    if (e.logging_type === "kg_reps") score += 3;
  } else if (np.goalKey === "fat_loss" || np.goalKey === "fitness") {
    if (e.exercise_type === "main") score += 3;
  }

  // Prefer keeping stable exercises with recent history rather than rotating unnecessarily
  if (recentIds.includes(e.id)) score += 2;
  if (favIds.includes(e.id)) score += 3;
  return score;
}

function calcExerciseSeconds(ex, sets, reps, restS, cfg = LIB?.RULES?.draft_defaults) {
  if (!ex || sets <= 0) return 0;
  const repMult =
    ex.logging_type === "seconds"
      ? 1
      : ex.logging_type === "minutes"
        ? 60
        : cfg?.working_rep_budget_s || 4;
  let workS = reps * repMult;
  if (ex.per_side) workS = workS * 2 + (cfg?.side_switch_s || 15);
  return sets * workS + Math.max(0, sets - 1) * restS;
}

function calcSessionSeconds(workItems, dbMap, minutes, cfg = LIB?.RULES?.draft_defaults) {
  if (!workItems.length) return 0;
  const warm =
    minutes < 20
      ? cfg?.short_session_warm_and_cool_s || 180
      : cfg?.warm_and_cool_s || 420;
  const transitions =
    workItems.length > 1
      ? (workItems.length - 1) * (cfg?.station_change_including_rest_s || 120)
      : 0;
  let sum = warm + transitions;
  for (let w of workItems) {
    let ex = dbMap[w.id];
    if (ex) sum += calcExerciseSeconds(ex, w.sets, w.reps, w.rest, cfg);
  }
  return sum;
}

function slotLabelVi(slot) {
  return (
    {
      F1: "Toàn thân A",
      F2: "Toàn thân B",
      F3: "Toàn thân C",
      U1: "Thân trên A",
      U2: "Thân trên B",
      L1: "Thân dưới A",
      L2: "Thân dưới B",
      Push: "Đẩy (Push)",
      Pull: "Kéo (Pull)",
    }[slot] || slot
  );
}

function resolveWeeklySlots(np, rules = LIB?.RULES) {
  const nDays = Math.max(1, Math.min(6, np.days.length || 3));
  let splitMismatch = null;
  let slots = rules?.weekly?.[String(nDays)] || ["F1", "F2", "F3"];

  if (
    np.split === "vtaper_5d" ||
    (np.split === "auto" && nDays === 5 && np.focus === "v_taper" && np.environment === "gym")
  ) {
    if (nDays === 5) {
      slots = ["U1", "L1", "Pull", "Push", "L2"];
    } else if (np.split === "vtaper_5d") {
      splitMismatch =
        "Lịch V-Taper mẫu chuẩn dành cho 5 buổi/tuần, hiện bạn chọn " +
        nDays +
        " ngày. Hệ thống tự chuyển sang khung " +
        nDays +
        " buổi phù hợp.";
    }
  } else if (np.split === "full_body") {
    const fb = ["F1", "F2", "F3", "F1", "F2", "F3"];
    slots = fb.slice(0, nDays);
    if (nDays >= 5) {
      splitMismatch =
        "Bạn chọn Full Body với " +
        nDays +
        " buổi/tuần; lưu ý theo dõi phục hồi giữa các ngày liên tiếp.";
    }
  } else if (np.split === "upper_lower") {
    if (nDays < 4) {
      splitMismatch =
        "Kiểu chia Thân trên / Thân dưới tối ưu nhất từ 4 buổi/tuần (hiện chọn " +
        nDays +
        " ngày).";
    }
    const ul = ["U1", "L1", "U2", "L2", "U1", "L2"];
    slots = ul.slice(0, nDays);
  } else if (np.split === "ppl") {
    if (nDays < 3) {
      splitMismatch =
        "Kiểu chia Push / Pull / Legs cần tối thiểu 3 buổi/tuần (hiện chọn " +
        nDays +
        " ngày).";
    }
    const ppl = ["Push", "Pull", "L1", "Push", "Pull", "L2"];
    slots = ppl.slice(0, nDays);
  }

  return { slots, splitMismatch };
}

function compressSessionToBudget(workItems, dbMap, minutes, np, cfg) {
  const limit = minutes * 60;
  let work = workItems.map((w) => ({ ...w }));
  const deferredSets = [];
  const isPriority = (ex) =>
    ex.primary_muscles.some((m) => np.priorityMuscles.includes(m));
  const isFoundational = (ex) =>
    ["squat", "hinge", "bridge", "push", "row", "vertical", "overhead"].includes(
      ex.movement_pattern,
    );

  const trimOrderIdx = (list) =>
    list
      .map((w, idx) => {
        const ex = dbMap[w.id];
        let keepWeight = 0;
        if (isPriority(ex)) keepWeight += 100;
        if (isFoundational(ex)) keepWeight += 40;
        if (ex.exercise_type === "main") keepWeight += 20;
        return { idx, keepWeight, sets: w.sets };
      })
      .sort((a, b) => a.keepWeight - b.keepWeight || b.sets - a.sets);

  let guard = 0;
  while (calcSessionSeconds(work, dbMap, minutes, cfg) > limit && guard++ < 80) {
    if (!work.length) break;
    const ranked = trimOrderIdx(work);
    // Pass 1: drop non-priority accessories with <= 2 sets before trimming main/priority sets
    const dropAcc = ranked.find(
      (r) =>
        r.keepWeight < 40 &&
        (work[r.idx].sets <= 2 ||
          calcSessionSeconds(work, dbMap, minutes, cfg) - limit > 240),
    );
    if (dropAcc) {
      const removed = work.splice(dropAcc.idx, 1)[0];
      deferredSets.push({
        id: removed.id,
        name_vi: dbMap[removed.id].name_vi,
        droppedSets: removed.sets,
        reason: "Ưu tiên giữ nhóm cơ mục tiêu trong quỹ " + minutes + " phút",
      });
      continue;
    }
    // Pass 2: trim 1 set from lowest-priority item with sets > 2, then sets > 1
    let trimTarget =
      ranked.find((r) => work[r.idx].sets > 2) ||
      ranked.find((r) => work[r.idx].sets > 1);
    if (trimTarget) {
      const item = work[trimTarget.idx];
      item.sets -= 1;
      const exRec = deferredSets.find((d) => d.id === item.id);
      if (exRec) exRec.droppedSets += 1;
      else
        deferredSets.push({
          id: item.id,
          name_vi: dbMap[item.id].name_vi,
          droppedSets: 1,
          reason: "Giảm hiệp phụ để vừa quỹ " + minutes + " phút",
        });
      continue;
    }
    // Pass 3: drop lowest priority item even if foundational when budget is super tight (10-15 min)
    if (work.length > 1) {
      const dropLast = ranked[0];
      const removed = work.splice(dropLast.idx, 1)[0];
      deferredSets.push({
        id: removed.id,
        name_vi: dbMap[removed.id].name_vi,
        droppedSets: removed.sets,
        reason: "Quỹ thời gian ngắn (" + minutes + "′)",
      });
    } else {
      break;
    }
  }

  return {
    work,
    deferredSets,
    seconds: calcSessionSeconds(work, dbMap, minutes, cfg),
  };
}

function planSessionV2(profile, dateOrSlot, history = [], opts = {}) {
  const lib = LIB || {};
  const db = lib.EXERCISES || [];
  const dbMap = lib.BY_ID || Object.fromEntries(db.map((e) => [e.id, e]));
  const rules = lib.RULES || {};
  const cfg = rules.draft_defaults || {};
  const minutes = Number(opts.minutes ?? profile.min ?? 45);
  if (!Number.isInteger(minutes) || minutes < 10 || minutes > 90)
    throw RangeError("minutes");

  const filtered = filterExercises(db, profile, rules, opts);
  const np = filtered.profile;

  if (filtered.blocked) {
    return {
      blocked: true,
      reasonCode: filtered.reasonCode,
      reason: filtered.reason,
      kind: "Chỉ mở Thư viện & Nhật ký",
      slot: null,
      work: [],
      ids: [],
      queue: [],
      counts: {},
      rests: {},
      seconds: 0,
      deferredSets: [],
      flags: { [filtered.reasonCode]: true },
      reasons: [filtered.reason],
    };
  }

  let slot = opts.slot || null;
  let dayIdxInPlan = -1;
  const { slots, splitMismatch } = resolveWeeklySlots(np, rules);

  if (!slot) {
    if (typeof dateOrSlot === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateOrSlot)) {
      dayIdxInPlan = np.days.indexOf(weekday(dateOrSlot));
      if (dayIdxInPlan < 0) {
        return {
          blocked: false,
          isRestDay: true,
          kind: "Nghỉ & Phục hồi",
          slot: "Rest",
          work: [],
          ids: [],
          queue: [],
          counts: {},
          rests: {},
          seconds: 0,
          deferredSets: [],
          flags: {},
          reasons: ["Ngày nghỉ theo lịch cá nhân. Có thể đi bộ nhẹ hoặc vận động khớp."],
          splitMismatch,
        };
      }
      slot = slots[dayIdxInPlan] || "F1";
    } else if (typeof dateOrSlot === "string") {
      slot = dateOrSlot;
    } else {
      slot = slots[0] || "F1";
    }
  } else {
    dayIdxInPlan = slots.indexOf(slot);
  }

  const eligible = filtered.items;
  const eligibleMap = Object.fromEntries(eligible.map((e) => [e.id, e]));
  const recentIds = history
    .filter((h) => h.status === "completed")
    .slice(-3)
    .flatMap((h) => (h.results || []).map((r) => r.exerciseId || r.i))
    .filter((x) => typeof x === "string");
  const favIds = np.favorites || [];

  const isVTaperGym =
    (np.split === "vtaper_5d" || (np.days.length === 5 && np.focus === "v_taper")) &&
    np.environment === "gym" &&
    lib.VTAPER_5D_TEMPLATE;

  let rawWork = [];
  let title = slotLabelVi(slot);
  let focusSummary = "";
  const reasons = [];
  if (splitMismatch) reasons.push(splitMismatch);

  const defaultSetsBase =
    np.difficulty === "beginner"
      ? cfg.beginner_sets || 1
      : np.difficulty === "intermediate"
        ? cfg.intermediate_sets || 2
        : 3;

  const pickForPattern = (pattern, usedIds, boostMuscles = []) => {
    const cands = eligible
      .filter((e) => e.movement_pattern === pattern && !usedIds.has(e.id))
      .sort((a, b) => {
        const bA = boostMuscles.some((m) => a.primary_muscles.includes(m)) ? 20 : 0;
        const bB = boostMuscles.some((m) => b.primary_muscles.includes(m)) ? 20 : 0;
        return (
          bB +
          scoreExerciseV2(b, np, recentIds, favIds) -
          (bA + scoreExerciseV2(a, np, recentIds, favIds))
        );
      });
    return cands[0] || null;
  };

  if (isVTaperGym && dayIdxInPlan >= 0 && lib.VTAPER_5D_TEMPLATE.days[dayIdxInPlan]) {
    let tplDay = lib.VTAPER_5D_TEMPLATE.days[dayIdxInPlan];
    title = tplDay.title;
    focusSummary = tplDay.focus;
    let templateItems = tplDay.work.map((w) => ({ ...w }));

    // Shoulder fatigue rule: move Saturday side_delts off Lower B if shoulderFatigued
    if (np.shoulderFatigued && slot === "L2") {
      templateItems = templateItems.filter((w) => w.id !== "cable_lateral");
      reasons.push(lib.VTAPER_5D_TEMPLATE.shoulder_fatigue_note);
    } else if (np.shoulderFatigued && slot === "Pull") {
      templateItems.push({ id: "cable_lateral", sets: 3, reps: [15, 20], rest: 60 });
      reasons.push("Đã chuyển 3 hiệp vai giữa từ Thứ 7 sang buổi Pull để bảo đảm phục hồi vai.");
    }

    const used = new Set();
    for (let item of templateItems) {
      let chosen = eligibleMap[item.id];
      if (!chosen && dbMap[item.id]) {
        // Pick eligible alternative or same pattern
        const orig = dbMap[item.id];
        chosen =
          orig.alternatives.map((id) => eligibleMap[id]).find(Boolean) ||
          pickForPattern(orig.movement_pattern, used, orig.primary_muscles);
      }
      if (chosen && !used.has(chosen.id)) {
        used.add(chosen.id);
        let sets = np.tired
          ? Math.max(1, item.sets - (chosen.exercise_type === "accessory" ? 1 : 0))
          : item.sets;
        if (np.difficulty === "beginner") sets = Math.min(sets, 2);
        const repRange = Array.isArray(item.reps) ? item.reps : [10, 12];
        const targetRep =
          chosen.logging_type === "seconds"
            ? repRange[0]
            : Math.round((repRange[0] + repRange[1]) / 2);
        rawWork.push({
          id: chosen.id,
          sets,
          reps: targetRep,
          repRange,
          rest: np.rest || item.rest || cfg.main_rest_s || 120,
          targetRir: cfg.rir || [2, 3],
        });
      }
    }
  } else {
    const slotPatterns = [...(rules.slots?.[slot] || ["squat", "row", "push", "hinge", "raise", "brace"])];
    // Add priority focus pattern if budget >= 45m and focus muscle not yet covered
    const used = new Set();
    for (let pat of slotPatterns) {
      const chosen = pickForPattern(pat, used, np.priorityMuscles);
      if (chosen) {
        used.add(chosen.id);
        const isMain = chosen.exercise_type === "main";
        const isPrio = chosen.primary_muscles.some((m) =>
          np.priorityMuscles.includes(m),
        );
        let sets = defaultSetsBase + (isMain || isPrio ? 1 : 0);
        if (np.goalKey === "strength" && isMain) sets = Math.max(sets, 3);
        if (np.tired && !isMain) sets = Math.max(1, sets - 1);
        sets = Math.min(4, Math.max(1, sets));

        const repRange =
          chosen.logging_type === "seconds"
            ? [cfg.hold_s || 20, 30]
            : chosen.logging_type === "minutes"
              ? [cfg.cardio_minutes || 5, 10]
              : isMain
                ? cfg.main_reps || [8, 12]
                : cfg.accessory_reps || [10, 15];
        const reps =
          chosen.logging_type === "seconds"
            ? cfg.hold_s || 20
            : chosen.logging_type === "minutes"
              ? cfg.cardio_minutes || 5
              : Math.round((repRange[0] + repRange[1]) / 2);

        const defaultRest =
          np.goalKey === "strength" && isMain
            ? 150
            : isMain
              ? cfg.main_rest_s || 120
              : cfg.accessory_rest_s || 75;

        rawWork.push({
          id: chosen.id,
          sets,
          reps,
          repRange,
          rest: np.rest || defaultRest,
          targetRir: cfg.rir || [2, 3],
        });
      }
    }
  }

  // Compress if over budget (e.g. 60 -> 30 min)
  const compressed = compressSessionToBudget(rawWork, dbMap, minutes, np, cfg);
  let work = compressed.work;
  const flags = {};

  if (compressed.deferredSets.length) {
    flags.compressed = true;
    reasons.push(
      "Đã tối ưu buổi tập về " +
        minutes +
        " phút, ưu tiên giữ nhóm cơ mục tiêu (" +
        (np.priorityMuscles.map((m) => lib.MUSCLES_VI?.[m] || m).join(", ") ||
          "bài chính") +
        ").",
    );
  }
  if (np.tired) {
    flags.tired = true;
    reasons.push("Bạn đang báo mệt — hệ thống giảm hiệp phụ để phục hồi tốt hơn.");
  }

  // Full Body pattern completeness check per BRIEF.md
  const isFullBodySlot = /^F[123]$/.test(slot);
  if (isFullBodySlot) {
    const patterns = work.map((w) => dbMap[w.id]?.movement_pattern);
    const hasKnee = patterns.some((p) => ["squat", "lunge", "knee_ext"].includes(p));
    const hasHip = patterns.some((p) => ["hinge", "bridge", "knee_flex"].includes(p));
    const hasPush = patterns.some((p) => ["push", "overhead"].includes(p));
    const hasPull = patterns.some((p) => ["row", "vertical"].includes(p)); // scapular (prone_w) NEVER counts as pull!

    if (!hasPull) {
      flags.missing_pull = true;
      reasons.push(
        "Thiếu bài kéo thân trên (kéo xô hoặc kéo ngang; bài nâng W nằm sấp không thay thế kéo xô). Ở nhà có thể bổ sung dây đàn hồi + điểm neo hoặc xà đơn.",
      );
    }
    const coveredGroups = [];
    if (hasKnee) coveredGroups.push("Đùi trước");
    if (hasHip) coveredGroups.push("Đùi sau/Mông");
    if (hasPush) coveredGroups.push("Đẩy");
    if (hasPull) coveredGroups.push("Kéo");
    if (coveredGroups.length < 3) {
      flags.partial_full_body = true;
      title = coveredGroups.length
        ? coveredGroups.join(" & ") + " (" + coveredGroups.length + " nhóm)"
        : "Buổi tập giới hạn thiết bị";
    }
  }

  if (!work.length) {
    flags.no_candidate = true;
    reasons.push(
      "Chưa có bài tập phù hợp với bộ lọc thiết bị/hạn chế hiện tại. Hãy kiểm tra lại thiết bị hoặc bài cần tránh.",
    );
  }

  const ids = work.map((w) => w.id);
  const counts = Object.fromEntries(work.map((w) => [w.id, w.sets]));
  const rests = Object.fromEntries(work.map((w) => [w.id, w.rest]));
  const repRanges = Object.fromEntries(work.map((w) => [w.id, w.repRange]));
  const targetReps = Object.fromEntries(work.map((w) => [w.id, w.reps]));
  const queue = work.flatMap((w) => Array(w.sets).fill(w.id));

  return {
    blocked: false,
    isRestDay: false,
    kind: title,
    focusSummary,
    slot,
    work,
    ids,
    queue,
    counts,
    rests,
    repRanges,
    targetReps,
    seconds: compressed.seconds,
    base: minutes < 20 ? cfg.short_session_warm_and_cool_s || 180 : cfg.warm_and_cool_s || 420,
    deferredSets: compressed.deferredSets,
    flags,
    reasons,
    splitMismatch,
  };
}

function planWeekV2(profile, history = [], opts = {}) {
  const np = normalizeProfileV2(profile);
  const rules = LIB?.RULES || {};
  const { slots, splitMismatch } = resolveWeeklySlots(np, rules);
  const dowNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

  const days = [];
  for (let d = 0; d < 7; d++) {
    const idx = np.days.indexOf(d);
    if (idx < 0) {
      days.push({
        dayIndex: d,
        dayName: dowNames[d],
        isRestDay: true,
        kind: d === 3 && np.days.length === 5 ? "Recovery / Nghỉ nhẹ" : "Nghỉ ngơi",
        slot: "Rest",
        work: [],
        ids: [],
        seconds: 0,
      });
    } else {
      const slot = slots[idx] || "F1";
      const s = planSessionV2(profile, slot, history, { ...opts, slot });
      days.push({
        dayIndex: d,
        dayName: dowNames[d],
        ...s,
      });
    }
  }

  const weeklySetsByMuscle = {};
  for (let day of days) {
    for (let w of day.work || []) {
      const ex = LIB?.BY_ID?.[w.id];
      if (!ex) continue;
      for (let m of ex.primary_muscles) {
        weeklySetsByMuscle[m] = (weeklySetsByMuscle[m] || 0) + w.sets;
      }
    }
  }

  return { days, weeklySetsByMuscle, splitMismatch, profile: np };
}

function replaceCandidatesV2(exerciseId, currentSession, profile, opts = {}) {
  const lib = LIB || {};
  const db = lib.EXERCISES || [];
  const dbMap = lib.BY_ID || {};
  const rules = lib.RULES || {};
  const cfg = rules.draft_defaults || {};
  const orig = dbMap[exerciseId];
  if (!orig) return [];

  const filtered = filterExercises(db, profile, rules, opts);
  if (filtered.blocked) return [];
  const eligibleMap = Object.fromEntries(filtered.items.map((e) => [e.id, e]));
  const np = filtered.profile;

  const existingIds = new Set(currentSession?.ids || []);
  const sets = currentSession?.counts?.[exerciseId] || 3;
  const reps = currentSession?.targetReps?.[exerciseId] || 10;
  const rest = currentSession?.rests?.[exerciseId] || cfg.accessory_rest_s || 75;
  const origSec = calcExerciseSeconds(orig, sets, reps, rest, cfg);
  const currentSec = currentSession?.seconds || 0;
  const limit = (opts.minutes ?? np.min) * 60;

  // Prefer documented alternatives first, then same movement_pattern + primary_muscles
  const candidateIds = new Set([
    ...(orig.alternatives || []),
    ...filtered.items
      .filter(
        (e) =>
          e.id !== exerciseId &&
          (e.movement_pattern === orig.movement_pattern ||
            e.primary_muscles.some((m) => orig.primary_muscles.includes(m))),
      )
      .map((e) => e.id),
  ]);

  const out = [];
  for (let cid of candidateIds) {
    if (cid === exerciseId || existingIds.has(cid)) continue;
    const cand = eligibleMap[cid];
    if (!cand) continue;
    const newSec = calcExerciseSeconds(cand, sets, reps, rest, cfg);
    if (currentSec - origSec + newSec <= limit) {
      out.push(cand);
    }
  }
  return out.sort(
    (a, b) => scoreExerciseV2(b, np) - scoreExerciseV2(a, np),
  );
}

function doubleProgressionV2(exerciseId, history = [], opts = {}) {
  const lib = LIB || {};
  const ex = lib.BY_ID?.[exerciseId];
  const cfg = lib.RULES?.draft_defaults || {};
  const targetRange = opts.targetReps ||
    (ex?.exercise_type === "main" ? cfg.main_reps : cfg.accessory_reps) || [8, 12];
  const topRep = targetRange[1];
  const ruleRef = { ruleId: "DP-V2", ruleVersion: "2.0" };

  if (opts.pain) {
    return {
      ...ruleRef,
      state: "stop",
      label: "Dừng tăng tải · Báo đau",
      reason:
        "Có dấu hiệu đau bất thường. Dừng tăng tạ và theo dõi kỹ thuật hoặc hỏi chuyên gia.",
      autoIncrease: false,
    };
  }
  if (
    ex &&
    (ex.logging_type === "seconds" ||
      ex.logging_type === "minutes" ||
      ex.movement_pattern === "cardio")
  ) {
    return {
      ...ruleRef,
      state: "not_applicable",
      label: "Giữ nhịp ổn định",
      reason: "Không áp dụng quy tắc tăng tạ kép cho cardio hoặc bài giữ tĩnh.",
      autoIncrease: false,
    };
  }

  // Group sets by workout log (compatible equipment/machine/band)
  const sessions = [];
  for (let log of history) {
    if (log.status === "skipped") continue;
    const rows = (log.results || []).filter((r) => {
      const rid = r.exerciseId || (typeof r.i === "string" ? r.i : lib.LEGACY_MAP?.[r.i]);
      if (rid !== exerciseId) return false;
      if (opts.machineId && r.machineId && r.machineId !== opts.machineId) return false;
      if (opts.bandLevel && r.bandLevel && r.bandLevel !== opts.bandLevel) return false;
      return true;
    });
    if (rows.length) sessions.push({ key: log.key, rows });
  }

  if (!sessions.length) {
    return {
      ...ruleRef,
      state: "hold",
      label: "Thiết lập mức tạ ban đầu",
      reason: "Chưa có dữ liệu 2 buổi gần nhất cho bài này.",
      autoIncrease: false,
    };
  }

  const latest = sessions[sessions.length - 1];
  const prev = sessions.length >= 2 ? sessions[sessions.length - 2] : null;
  const hasMissingRir = latest.rows.some((r) => r.rir == null || !Number.isFinite(r.rir));

  if (hasMissingRir) {
    return {
      ...ruleRef,
      state: "hold",
      label: "Giữ tạ",
      reason: "Thiếu dữ liệu RIR ở buổi gần nhất nên chưa đề xuất tăng tải.",
      autoIncrease: false,
    };
  }

  const sessionPassed = (s) => {
    const loads = s.rows.map((r) => r.kg ?? 0);
    const sameLoad = loads.every((k) => k === loads[0]);
    const allTop = s.rows.every((r) => (r.reps || 0) >= topRep);
    const enoughRir = s.rows.every((r) => (r.rir ?? 0) >= 2);
    return { ok: sameLoad && allTop && enoughRir, load: loads[0] };
  };

  const lCheck = sessionPassed(latest);
  if (!lCheck.ok) {
    return {
      ...ruleRef,
      state: "hold",
      label: "Giữ tạ",
      reason:
        "Tiếp tục tích lũy số lần tới đầu trên khoảng " +
        targetRange[0] +
        "–" +
        topRep +
        " reps với RIR ≥ 2.",
      autoIncrease: false,
    };
  }

  if (opts.fatigued) {
    return {
      ...ruleRef,
      state: "hold",
      label: "Giữ tạ · Đang mệt",
      reason: "Bạn đang báo mệt hoặc phục hồi chưa rõ, tạm giữ mức tạ hiện tại.",
      autoIncrease: false,
    };
  }

  const pCheck = prev ? sessionPassed(prev) : { ok: false, load: null };
  if (pCheck.ok && pCheck.load === lCheck.load) {
    const stepKg = ex?.logging_type === "kg_reps" ? (lCheck.load >= 20 ? 2 : 1) : 0;
    return {
      ...ruleRef,
      state: "consider_increase",
      label: "Cân nhắc tăng",
      currentKg: lCheck.load,
      stepKg,
      suggestedKg: lCheck.load + stepKg,
      reason:
        ex?.logging_type === "kg_reps"
          ? `Đã đạt ${topRep} reps cả 2 buổi gần nhất với RIR ≥ 2 ở mức ${lCheck.load} kg. Cân nhắc tăng +${stepKg} kg (${lCheck.load + stepKg} kg) nếu kỹ thuật ổn định.`
          : `Đã đạt ${topRep} reps cả 2 buổi gần nhất với RIR ≥ 2. Có thể nâng độ khó nhẹ ở buổi tới.`,
      autoIncrease: false,
    };
  }

  return {
    ...ruleRef,
    state: "confirm",
    label: "Xác nhận",
    currentKg: lCheck.load,
    reason:
      `Đã chạm đầu trên ${topRep} reps với RIR ≥ 2 trong 1 buổi. Giữ nguyên mức tạ thêm 1 buổi để xác nhận trước khi tăng.`,
    autoIncrease: false,
  };
}

function coachSessionReviewV2(log, profile, history = []) {
  const lib = LIB || {};
  const np = normalizeProfileV2(profile);
  const dbMap = lib.BY_ID || {};
  const legacyMap = lib.LEGACY_MAP || {};
  const getExId = (r) =>
    r.exerciseId || (typeof r.i === "string" ? r.i : legacyMap[r.i] || null);

  const plannedSets = log?.queue?.length || 0;
  const doneSets = log?.results?.length || 0;

  // Weekly direct sets per muscle over the last 7 days including this log
  const refKey = log?.key || dateKey();
  const weekStart = dateKey(-6, new Date(refKey + "T12:00"));
  const allLogs = [...history.filter((h) => h.id !== log?.id), ...(log ? [log] : [])];
  const weekSets = {};
  for (let h of allLogs) {
    if (h.key < weekStart || h.key > refKey || h.status === "skipped") continue;
    for (let r of h.results || []) {
      const ex = dbMap[getExId(r)];
      if (!ex) continue;
      for (let m of ex.primary_muscles) {
        weekSets[m] = (weekSets[m] || 0) + 1;
      }
    }
  }

  // Compare reps / load vs previous completed log for exercises in this session
  const deltas = [];
  const seen = new Set();
  for (let r of log?.results || []) {
    const eid = getExId(r);
    if (!eid || seen.has(eid)) continue;
    seen.add(eid);
    const curRows = (log.results || []).filter((x) => getExId(x) === eid);
    const curReps = curRows.reduce((s, x) => s + (x.reps || 0), 0);
    const prevLog = [...history]
      .reverse()
      .find(
        (h) =>
          h.id !== log.id &&
          h.key <= refKey &&
          h.status !== "skipped" &&
          (h.results || []).some((x) => getExId(x) === eid),
      );
    if (prevLog) {
      const prevRows = prevLog.results.filter((x) => getExId(x) === eid);
      const prevReps = prevRows.reduce((s, x) => s + (x.reps || 0), 0);
      const diff = curReps - prevReps;
      const exName = dbMap[eid]?.name_vi || eid;
      if (diff !== 0) {
        deltas.push({
          id: eid,
          name: exName,
          diff,
          text: `${exName} ${diff > 0 ? "tăng" : "giảm"} ${Math.abs(diff)} reps so với buổi trước.`,
        });
      }
    }
  }

  const weekPlan = planWeekV2(profile, history);
  const muscleLines = [];
  const prioList = np.priorityMuscles.length
    ? np.priorityMuscles
    : ["side_delts", "rear_delts", "lats"];
  for (let m of prioList) {
    const target =
      weekPlan.weeklySetsByMuscle[m] ||
      lib.WEEKLY_VOLUME_TARGETS?.[m]?.range?.[0] ||
      10;
    const done = weekSets[m] || 0;
    const mName = lib.MUSCLES_VI?.[m] || m;
    const remain = Math.max(0, target - done);
    muscleLines.push({
      muscle: m,
      name: mName,
      done,
      target,
      remain,
      text:
        remain > 0
          ? `${mName} đạt ${done}/${target} hiệp tuần này (còn ${remain} hiệp theo kế hoạch).`
          : `${mName} đã đạt đủ ${done}/${target} hiệp mục tiêu tuần này.`,
    });
  }

  const firstRemain = muscleLines.find((x) => x.remain > 0);
  const recommendation = np.abnormalPain
    ? "Có dấu hiệu đau bất thường — giữ nguyên tải, tạm ngừng bài gây đau."
    : np.tired
      ? "Ưu tiên nghỉ ngơi và phục hồi trước khi bổ sung thêm hiệp phụ."
      : firstRemain
        ? `Giữ mức tạ ổn định ở các bài chính và ưu tiên hoàn thành ${firstRemain.remain} hiệp ${firstRemain.name.toLowerCase()} khi đã phục hồi.`
        : "Đã hoàn thành tốt khối lượng mục tiêu trong tuần. Duy trì kỹ thuật và RIR 1–3.";

  return {
    ruleId: "V2-COACH-REVIEW",
    ruleVersion: "2.0",
    createdAt: new Date().toISOString(),
    inputReferences: [log?.id || refKey, np.goalKey, np.focus, np.environment],
    setsDone: doneSets,
    setsPlanned: plannedSets,
    headline: `Hôm nay bạn đã hoàn thành ${doneSets}/${plannedSets || doneSets} hiệp.`,
    muscleLines,
    deltas,
    recommendation,
    weekSets,
  };
}

function computeStreakV2(stateObj, refKey = dateKey()) {
  const activeDates = new Set();
  for (let k of stateObj?.checkins || []) if (k) activeDates.add(k);
  for (let l of stateObj?.logs || []) {
    if (l?.key && l.status !== "skipped" && (l.results?.length || l.count))
      activeDates.add(l.key);
  }
  const refDate = new Date(refKey + "T12:00");
  const checkedToday = activeDates.has(refKey);
  let streak = 0;
  let cursor = checkedToday ? 0 : -1;
  while (cursor > -3660) {
    const k = dateKey(cursor, refDate);
    if (activeDates.has(k)) {
      streak++;
      cursor--;
    } else {
      break;
    }
  }
  // Best streak across sorted dates
  const sorted = [...activeDates].sort();
  let best = streak,
    run = 0,
    prevMs = null;
  for (let k of sorted) {
    const ms = Date.parse(k + "T12:00");
    if (prevMs != null && Math.round((ms - prevMs) / 86400000) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevMs = ms;
  }
  const last7 = [];
  for (let i = -6; i <= 0; i++) {
    const k = dateKey(i, refDate);
    last7.push({ key: k, active: activeDates.has(k), isToday: i === 0 });
  }
  return {
    streak,
    best,
    checkedToday,
    totalDays: activeDates.size,
    last7,
  };
}

function planSessionForDateV2(profile, dateStr, history = [], opts = {}) {
  const np = normalizeProfileV2(profile);
  const rawMinutes =
    opts.overrideMins != null
      ? Number(opts.overrideMins)
      : opts.minutes != null
        ? Number(opts.minutes)
        : np.min || 45;
  if (!Number.isFinite(rawMinutes) || rawMinutes < 10) {
    const safeReq = Number.isFinite(rawMinutes) ? Math.round(rawMinutes) : 0;
    return {
      blocked: false,
      isRestDay: false,
      kind: "",
      work: [],
      ids: [],
      queue: [],
      counts: {},
      rests: {},
      repRanges: {},
      targetReps: {},
      seconds: 0,
      flags: { insufficient_time: true },
      reasons: [],
      requestedMinutes: safeReq,
      insufficientTime: true,
      insufficientReason: Number.isFinite(rawMinutes)
        ? `Thời lượng ${safeReq} phút quá ngắn (tối thiểu 10 phút). Hãy chọn mốc dài hơn.`
        : "Thời lượng không hợp lệ (tối thiểu 10 phút). Hãy chọn mốc dài hơn.",
    };
  }
  const requestedMinutes = Math.min(90, Math.max(10, Math.round(rawMinutes)));
  const session = planSessionV2(profile, dateStr, history, {
    ...opts,
    minutes: requestedMinutes,
  });
  let insufficientTime = false;
  let insufficientReason = "";
  if (!session.isRestDay && !session.blocked) {
    if (!session.work || session.work.length === 0) {
      insufficientTime = true;
      insufficientReason = `Thời lượng ${requestedMinutes} phút không đủ cho buổi tập tối thiểu với thiết bị hiện tại. Hãy chọn mốc dài hơn.`;
    } else if (session.seconds > requestedMinutes * 60) {
      insufficientTime = true;
      insufficientReason = `Thời lượng ${requestedMinutes} phút không đủ hoàn thành các bài tối thiểu (~${Math.ceil(session.seconds / 60)} phút). Hãy chọn mốc dài hơn.`;
    }
  }
  return {
    ...session,
    requestedMinutes,
    insufficientTime,
    insufficientReason,
  };
}

function diffSessionPlansV2(baseSession, draftSession) {
  const baseWork = baseSession?.work || [];
  const draftWork = draftSession?.work || [];
  const baseById = Object.fromEntries(baseWork.map((w) => [w.id, w]));
  const draftIds = new Set(draftWork.map((w) => w.id));

  const kept = draftWork.map((w) => ({
    id: w.id,
    sets: w.sets,
    baseSets: baseById[w.id]?.sets ?? w.sets,
  }));
  const dropped = baseWork
    .filter((w) => !draftIds.has(w.id))
    .map((w) => ({
      id: w.id,
      sets: w.sets,
    }));

  let summaryText = "Giữ nguyên danh sách bài tập, điều chỉnh số hiệp phù hợp.";
  if (dropped.length > 0) {
    summaryText = `Giữ các bài chính. Bỏ ${dropped.length} bài phụ để vừa thời gian bạn chọn.`;
  } else if (draftWork.length > baseWork.length) {
    summaryText = `Bổ sung thêm ${draftWork.length - baseWork.length} bài để tận dụng thời lượng mới.`;
  }

  return {
    baseCount: baseWork.length,
    draftCount: draftWork.length,
    kept,
    dropped,
    summaryText,
  };
}

function computeElapsedMs(session, nowMs = Date.now()) {
  if (!session || typeof session !== "object") return 0;
  const start = Number(session.start ?? session.startedAt);
  if (!Number.isFinite(start) || start <= 0) return 0;
  const pausedAt = Number(session.pausedAt ?? session.paused ?? 0);
  const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const refMs = Number.isFinite(pausedAt) && pausedAt > 0 ? pausedAt : safeNow;
  const rawPausedMs = Number(session.pausedMs);
  const pausedMs = Number.isFinite(rawPausedMs) ? Math.max(0, rawPausedMs) : 0;
  return Math.max(0, refMs - start - pausedMs);
}

function cloneMealItemsForCopy(
  sourceItems = [],
  selectedIds = [],
  portionOverrides = {},
  batchIdOrOpts = {},
) {
  if (!Array.isArray(sourceItems) || !sourceItems.length) return [];
  const opts =
    typeof batchIdOrOpts === "string"
      ? { batchId: batchIdOrOpts }
      : batchIdOrOpts || {};
  const selectedSet =
    selectedIds instanceof Set
      ? selectedIds
      : new Set(Array.isArray(selectedIds) ? selectedIds : []);
  const batchId =
    opts.batchId ||
    `batch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  let seq = 0;
  const makeId =
    typeof opts.idFactory === "function"
      ? opts.idFactory
      : (srcId) =>
          `cp_${Date.now().toString(36)}_${++seq}_${Math.random().toString(36).slice(2, 6)}_${String(srcId || "x").slice(-4)}`;

  const out = [];
  for (const item of sourceItems) {
    if (!item || !selectedSet.has(item.id)) continue;
    const origG = Number(item.g) > 0 ? Number(item.g) : 100;
    const rawOverride =
      portionOverrides && Object.prototype.hasOwnProperty.call(portionOverrides, item.id)
        ? Number(portionOverrides[item.id])
        : origG;
    const g =
      Number.isFinite(rawOverride) && rawOverride > 0
        ? Math.min(5000, rawOverride)
        : origG;

    const baseVal =
      item.base && item.base.value !== "" && item.base.value != null
        ? Number(item.base.value)
        : null;
    const value =
      baseVal != null && Number.isFinite(baseVal)
        ? (baseVal * g) / 100
        : ((Number(item.value) || 0) * g) / origG;

    const macros = {};
    for (const k of ["p", "c", "f"]) {
      const bMacro =
        item.base && item.base[k] !== "" && item.base[k] != null
          ? Number(item.base[k])
          : null;
      const iMacro =
        item[k] !== "" && item[k] != null ? Number(item[k]) : null;
      if (bMacro != null && Number.isFinite(bMacro)) {
        macros[k] = (bMacro * g) / 100;
      } else if (iMacro != null && Number.isFinite(iMacro)) {
        macros[k] = (iMacro * g) / origG;
      } else {
        macros[k] = null;
      }
    }

    const cloned = {
      ...item,
      id: makeId(item.id),
      key: opts.targetDate || item.key,
      meal: opts.targetMeal || item.meal || "Trưa",
      g,
      value,
      p: macros.p,
      c: macros.c,
      f: macros.f,
      batchId,
      copiedFrom: item.id,
    };
    if (item.base && typeof item.base === "object") {
      cloned.base = { ...item.base };
    }
    out.push(cloned);
  }
  return out;
}

function sumMealSelection(items = []) {
  let kcal = 0;
  let p = 0;
  let c = 0;
  let f = 0;
  let hasP = false;
  let hasC = false;
  let hasF = false;
  let hasMissingMacros = false;
  const isValidMacro = (v) =>
    v != null && String(v).trim() !== "" && Number.isFinite(Number(v));
  for (const item of items) {
    if (!item) continue;
    kcal += Number(item.value) || 0;
    if (isValidMacro(item.p)) {
      p += Number(item.p);
      hasP = true;
    } else {
      hasMissingMacros = true;
    }
    if (isValidMacro(item.c)) {
      c += Number(item.c);
      hasC = true;
    } else {
      hasMissingMacros = true;
    }
    if (isValidMacro(item.f)) {
      f += Number(item.f);
      hasF = true;
    } else {
      hasMissingMacros = true;
    }
  }
  return {
    count: items.length,
    kcal,
    p: hasP ? p : null,
    c: hasC ? c : null,
    f: hasF ? f : null,
    hasMissingMacros,
  };
}

function removeBatchFromList(list = [], batchId) {
  if (!Array.isArray(list) || !batchId) {
    return { remaining: Array.isArray(list) ? [...list] : [], removedCount: 0 };
  }
  const remaining = list.filter((item) => !item || item.batchId !== batchId);
  return { remaining, removedCount: list.length - remaining.length };
}

const _betterMeExports = {
  estimate,
  portion,
  routine,
  average,
  coach,
  dateKey,
  weekday,
  catalog,
  total,
  waterOn,
  volume,
  normalizeProfileV2,
  filterExercises,
  calcExerciseSeconds,
  calcSessionSeconds,
  compressSessionToBudget,
  planSessionV2,
  planSessionForDateV2,
  diffSessionPlansV2,
  computeElapsedMs,
  cloneMealItemsForCopy,
  sumMealSelection,
  removeBatchFromList,
  planWeekV2,
  replaceCandidatesV2,
  doubleProgressionV2,
  coachSessionReviewV2,
  computeStreakV2,
};

if (typeof window !== "undefined") {
  window.BetterMeEngine = _betterMeExports;
}

if (typeof module !== "undefined") {
  module.exports = _betterMeExports;
}
