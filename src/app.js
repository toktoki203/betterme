const $ = (s) => document.querySelector(s),
  d = $("dialog"),
  m = $("main"),
  miniBar = $("#miniBar"),
  activeRoot = $("#activeRoot"),
  toastRoot = $("#toastRoot"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");

const LIB_DATA = typeof BM_LIB !== "undefined" ? BM_LIB : null;
const DB = LIB_DATA?.EXERCISES || [];
const DB_MAP = LIB_DATA?.BY_ID || Object.fromEntries(DB.map((e) => [e.id, e]));

let state = {
    min: 45,
    time: "18:00",
    water: 0,
    food: [],
    weights: [],
    logs: [],
    checkins: [],
    waist: [],
    planExceptions: {},
    active: null,
  },
  page = 0,
  index = 0,
  play = !reduce.matches,
  speed = 1,
  mirrorSide = false,
  animTime = 0,
  forceRig = false,
  workoutSubTab = "plan", // "plan" | "library"
  anatomyCollapsed = false,
  workoutMinimized = false,
  foodQuery = "",
  filterMuscle = "all",
  filterEnv = "all",
  searchQuery = "",
  atlasBack = false,
  undoStash = null,
  toastTimer = null,
  durationDraft = null,
  lastToggleAt = {},
  openRirRows = {};

const names = ["Ngực", "Vai", "Tay trước", "Bụng", "Đùi trước", "Bắp chân"],
  ex = [
    "Ép ngực đứng",
    "Nâng tay ngang",
    "Cuốn tay trước",
    "Gập bụng đứng",
    "Squat",
    "Nhón gót",
  ],
  tabs = ["Hôm nay", "Tập luyện", "Dinh dưỡng", "Tiến độ", "Coach"],
  icons = [
    "M3 10L12 3L21 10V21H15V14H9V21H3Z",
    "M2 9V15M5 6V18M5 12H19M19 6V18M22 9V15",
    "M4 3V9Q7 14 10 9V3M7 3V21M19 21V3Q14 6 15 13H19",
    "M4 20V14M12 20V4M20 20V9",
    "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z",
  ];

const QUICK_FOODS = [
  { name: "Ức gà áp chảo", meal: "Trưa", g: 150, p: 31, c: 0, f: 3.6, value: 165 },
  { name: "Trứng gà luộc", meal: "Sáng", g: 100, p: 13, c: 1.1, f: 11, value: 155 },
  { name: "Cơm trắng", meal: "Trưa", g: 150, p: 2.7, c: 28, f: 0.3, value: 130 },
  { name: "Yến mạch cán dẹt", meal: "Sáng", g: 60, p: 13.5, c: 67, f: 7, value: 379 },
  { name: "Sữa chua Hy Lạp", meal: "Phụ", g: 150, p: 10, c: 3.6, f: 0.4, value: 59 },
  { name: "Thịt bò thăn", meal: "Tối", g: 150, p: 27, c: 0, f: 7, value: 177 },
  { name: "Chuối chín", meal: "Phụ", g: 120, p: 1.1, c: 23, f: 0.3, value: 89 },
  { name: "Whey Protein Isolate", meal: "Phụ", g: 32, p: 82, c: 4, f: 2, value: 362 },
];

const dow = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const uid = () => crypto.randomUUID?.() || Date.now() + "-" + Math.random();
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const fmt = (x) =>
  x == null ? "—" : Number(x.toFixed(1)).toLocaleString("vi-VN");
const fmtClock = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return mm + ":" + ss;
};
const short = (k) => k.slice(5).split("-").reverse().join("/");
const dowLong = [
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
  "Chủ Nhật",
];
const formatDateLongVi = (k) => `${dowLong[weekday(k)] || ""}, ${short(k)}`;

restore(state);
state.checkins ??= [];
state.waist ??= [];
state.planExceptions ??= {};
for (let e of catalog.slice(6)) {
  names.push(e.muscle);
  ex.push(e.name);
}
let today = dateKey(),
  selected = today,
  range = 7;

// If an in-progress session exists on reload, keep it in mini-player until user taps start() / resume
if (state.active) workoutMinimized = true;

if (!state.initial) {
  let j = weekday(dateKey());
  state.initial = {
    goal: "Tăng cơ",
    level: "Trung cấp",
    gear: "Gym & Máy",
    environment: "gym",
    equipment: [...(LIB_DATA?.ENVIRONMENTS?.gym?.default_equipment || [])],
    focus: "v_taper",
    customMuscles: ["side_delts", "rear_delts", "lats"],
    split: "auto",
    min: state.min || 45,
    time: state.time || "18:00",
    days: [j, (j + 1) % 7, (j + 2) % 7, (j + 4) % 7, (j + 5) % 7].sort(
      (a, b) => a - b,
    ),
    avoid: [],
    avoidIds: [],
    avoidMuscles: [],
  };
  save();
}

const profile = () => state.plans.at(-1) || state.initial;
const daily = (k) =>
  state.logs.find(
    (x) => x.key === k && x.dailyPlanId && !x.extra && x.status === "completed",
  );

function save() {
  if (state.readError || !repo.write(state)) {
    $("header small").textContent = "Không thể lưu trên máy";
    return false;
  }
  return true;
}

const btn = (label, action, cls = "") =>
  `<button type="button" class="${cls}" onclick="${action}">${label}</button>`;
const num = (
  id,
  label,
  v = "",
  min = 0,
  max = 10000,
  step = "any",
  req = false,
) =>
  `<label>${label}<input type="number" id="${id}" value="${esc(v || v === 0 ? v : "")}" min="${min}" max="${max}" step="${step}" ${req ? "required" : ""}></label>`;
const sel = (id, label, items, v) =>
  `<label>${label}<select id="${id}">${items.map((x) => `<option value="${esc(x)}" ${v == x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const checks = (id, labels, values, keys = null) =>
  labels
    .map((name, i) => {
      const val = keys ? keys[i] : i;
      return `<label class="check"><input type="checkbox" name="${id}" value="${esc(val)}" ${values.includes(val) ? "checked" : ""}>${esc(name)}</label>`;
    })
    .join("");
const checked = (id) =>
  Array.from(d.querySelectorAll("[name=" + id + "]:checked"), (e) =>
    isNaN(e.value) || e.value === "" ? e.value : +e.value,
  );
const checkedStr = (id) =>
  Array.from(d.querySelectorAll("[name=" + id + "]:checked"), (e) => e.value);
const val = (id) => $("#" + id).value;
const n = (id) =>
  $("#" + id)?.value === "" || !$("#" + id) ? null : +$("#" + id).value;

function form(title, bodyHtml, fn, cta = "Lưu") {
  show(
    title,
    "<form>" +
      bodyHtml +
      '<button type="submit" class="wide red">' +
      cta +
      "</button></form>",
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    fn();
  };
}
function refresh() {
  save();
  if (d.open) d.close();
  render();
}

/* ==================== Tactile Burst FX & Undo Toast ==================== */
function spawnBurst(anchorEl) {
  if (reduce.matches || !anchorEl) return;
  try {
    navigator.vibrate?.(16);
  } catch {}
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ["#de2036", "#16a34a", "#181a21", "#f59e0b", "#ff6b7d"];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "burst-particle";
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
    const dist = 26 + Math.random() * 34;
    p.style.left = cx - 3.5 + "px";
    p.style.top = cy - 3.5 + "px";
    p.style.background = colors[i % colors.length];
    p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    p.style.setProperty("--dy", Math.sin(angle) * dist + "px");
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }
}

function showToast(msg, withUndo = false) {
  if (!toastRoot) return;
  clearTimeout(toastTimer);
  toastRoot.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${withUndo ? `<button type="button" onclick="undoRemove()">Hoàn tác</button>` : ""}</div>`;
  toastTimer = setTimeout(() => {
    toastRoot.innerHTML = "";
    undoStash = null;
  }, 4200);
}

function checkInToday(ev) {
  state.checkins ??= [];
  const k = dateKey();
  const hasWorkoutToday = state.logs.some(
    (l) => l.key === k && l.status !== "skipped" && (l.results?.length || l.count),
  );
  const idx = state.checkins.indexOf(k);
  if (idx >= 0) {
    if (hasWorkoutToday) {
      showToast("Đã tự động ghi nhận chuỗi nhờ buổi tập hôm nay!");
      return;
    }
    state.checkins.splice(idx, 1);
    save();
    render();
    return;
  }
  state.checkins.push(k);
  save();
  const anchor = ev?.currentTarget || $("#checkinBtn");
  spawnBurst(anchor);
  render();
  const badge = $("#flameBadge");
  if (badge && !reduce.matches) badge.classList.add("pop-fx");
  const st = computeStreakV2(state, k);
  showToast(`Đã điểm danh! Chuỗi hiện tại: ${st.streak} ngày liên tiếp.`);
}

/* ==================== SVG Anatomical Muscle Map (V2 ID-linked) ==================== */
const FRONT_REGIONS = [
  { m: "chest", label: "Ngực", d: "M1 44Q14 37 26 47L22 61Q12 68 1 62Z" },
  { m: "upper_chest", label: "Ngực trên", d: "M2 37Q14 33 25 42L24 47Q13 40 2 43Z" },
  { m: "front_delts", label: "Vai trước", d: "M23 42Q35 36 39 51L28 53Z" },
  { m: "side_delts", label: "Vai giữa", d: "M35 38Q43 44 43 60L35 58Z" },
  { m: "biceps", label: "Tay trước", d: "M30 58L41 62L43 83Q32 81 30 58" },
  { m: "core", label: "Bụng", d: "M1 66L13 66L10 96L1 101Z" },
  { m: "quads", label: "Đùi trước", d: "M4 113L20 103Q28 127 16 152Q7 152 4 113" },
  { m: "calves", label: "Bắp chân", d: "M9 162L20 161Q25 175 14 192Z" },
];
const REAR_REGIONS = [
  { m: "rear_delts", label: "Vai sau", d: "M24 38Q39 38 41 56L28 56Z" },
  { m: "lats", label: "Xô", d: "M4 58L25 56L18 88L4 93Z" },
  { m: "mid_back", label: "Lưng giữa", d: "M1 38L23 43L18 65L1 63Z" },
  { m: "triceps", label: "Tay sau", d: "M30 58L41 60L47 84L37 85Z" },
  { m: "glutes", label: "Mông", d: "M1 98Q21 85 23 111Q17 125 1 116Z" },
  { m: "hamstrings", label: "Đùi sau", d: "M4 121L23 117L16 156L8 153Z" },
  { m: "calves", label: "Bắp chân", d: "M9 163L18 162Q25 171 14 193Z" },
];

function muscleFill(m, primary, secondary) {
  if (primary.includes(m)) return "#de2036";
  if (secondary.includes(m)) return "#f59e0b";
  return "#cbd1db";
}

function bodyMapSvg(primary = [], secondary = [], rearView = false, tapMode = false) {
  const regs = rearView ? REAR_REGIONS : FRONT_REGIONS;
  const silhouette = rearView
    ? "M0 26L9 26L11 35Q40 37 41 56L58 115L50 123L26 66L19 94L25 113L21 156L23 174L18 198L21 208L7 208L6 154L0 116Z"
    : "M-1 29L8 26L10 34L32 41L43 76L57 111L55 127L48 124L45 111L30 82L25 65L18 93L25 112L20 157L23 174L17 198L23 209L8 209L7 195L6 158L0 120Z";
  return (
    `<div class="map"><svg viewBox="0 0 128 214" role="img" aria-label="${rearView ? "Nhóm cơ mặt sau" : "Nhóm cơ mặt trước"}">` +
    `<ellipse cx="64" cy="16" rx="12" ry="15" fill="#aab1bf"/>` +
    [1, -1]
      .map(
        (k) =>
          `<g transform="translate(64 0) scale(${k} 1)" stroke="#30343e" stroke-width="1.1">` +
          `<path fill="#b8c0ce" d="${silhouette}"/>` +
          regs
            .map(
              (r) =>
                `<path ${tapMode ? `data-m="${r.m}" role="button"` : ""} aria-label="${r.label}" fill="${muscleFill(r.m, primary, secondary)}" d="${r.d}"/>`,
            )
            .join("") +
          `</g>`,
      )
      .join("") +
    `</svg></div>`
  );
}

function muscleArtForSession(ids) {
  const prim = [];
  const sec = [];
  for (let id of ids || []) {
    const exObj =
      typeof id === "string" ? DB_MAP[id] : DB_MAP[LIB_DATA?.LEGACY_MAP?.[id]];
    if (exObj) {
      prim.push(...exObj.primary_muscles);
      sec.push(...exObj.secondary_muscles);
    } else if (typeof id === "number") {
      const mMap = [
        "chest",
        "side_delts",
        "biceps",
        "core",
        "quads",
        "calves",
        "lats",
        "hamstrings",
        "mid_back",
        "quads",
        "core",
        "glutes",
      ];
      if (mMap[id]) prim.push(mMap[id]);
    }
  }
  const rearCount = prim.filter((x) =>
    ["lats", "mid_back", "rear_delts", "glutes", "hamstrings", "triceps"].includes(x),
  ).length;
  const frontCount = prim.filter((x) =>
    ["chest", "upper_chest", "front_delts", "side_delts", "biceps", "quads", "core"].includes(x),
  ).length;
  return bodyMapSvg(prim, sec, rearCount > frontCount, false);
}

/* ==================== Exercise Resolution & 4:5 Player ==================== */
function resolveEx(idOrIdx) {
  if (typeof idOrIdx === "string" && DB_MAP[idOrIdx]) return DB_MAP[idOrIdx];
  if (typeof idOrIdx === "number") {
    const mapped = LIB_DATA?.LEGACY_MAP?.[idOrIdx];
    if (mapped && DB_MAP[mapped]) return DB_MAP[mapped];
    const v1 = catalog[idOrIdx];
    if (v1) {
      return {
        id: String(idOrIdx),
        legacyIdx: idOrIdx,
        name_vi: v1.name,
        name_en: v1.name,
        primary_muscles: [],
        secondary_muscles: [],
        equipment_all: v1.weight ? ["db"] : [],
        movement_pattern: v1.pattern,
        difficulty: "beginner",
        exercise_type: "main",
        logging_type: v1.logging === "weight" ? "kg_reps" : v1.logging,
        per_side: false,
        phase_vi: [
          "Vào tư thế chuẩn bị ổn định, giữ lưng trung tính",
          "Thực hiện động tác có kiểm soát theo đúng biên độ",
          "Trở về tư thế ban đầu, hít thở đều",
        ],
        mistakes_vi: "Vung người lấy đà hoặc nín thở",
        breathing_vi: "Thở ra khi dùng lực, hít vào khi trở về.",
        camera: "side",
        keyframes_seconds: [0, 1.5, 2, 4],
        media: { plate: null, poster: null, video: null },
        alternatives: [],
      };
    }
  }
  return DB[0];
}

function renderThumb(exObj) {
  const badge = exObj?.media?.video ? `<i class="play-badge" aria-hidden="true">▶</i>` : "";
  if (typeof RIG !== "undefined" && RIG.has(exObj.id)) {
    return `<div class="thumb">${RIG.render(exObj.id, 1.5, { width: 58, height: 72, label: exObj.name_vi })}${badge}</div>`;
  }
  if (exObj.media?.poster) {
    return `<div class="thumb"><img src="${exObj.media.poster}" alt="${esc(exObj.name_vi)}" loading="lazy"/>${badge}</div>`;
  }
  return `<div class="thumb">${RIG.render("_default", 0, { width: 58, height: 72 })}</div>`;
}

function phaseNameAt(t) {
  if (t < 0.35) return "0s · Chuẩn bị";
  if (t < 1.45) return "Thực hiện";
  if (t <= 2.15) return "1.5–2s · Giữ đỉnh";
  return "Trả về kiểm soát";
}

function ring(n) {
  return (
    '<svg class="ring" viewBox="0 0 80 80"><g fill="none" stroke-width="8"><circle cx="40" cy="40" r="34" stroke="#eeeef2"/><circle cx="40" cy="40" r="34" stroke="#de2036" pathLength="100" stroke-linecap="round" stroke-dasharray="' +
    Math.min(100, Math.max(0, n * 100)) +
    ' 100"/></g></svg>'
  );
}

let lastSheetTrigger = null;

function show(title, html) {
  if (!d.open) {
    lastSheetTrigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }
  d.style.transform = "";
  d.setAttribute("aria-label", title);
  d.innerHTML =
    "<div class='sticky'><div class='handle'></div><div class='row'><h2>" +
    title +
    '</h2><button type="button" aria-label="Đóng" onclick="closeModal()">×</button></div></div>' +
    html;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  d.querySelector("button")?.focus({ preventScroll: true });
  let h = $(".handle"),
    y;
  h.onpointerdown = (e) => {
    y = e.clientY;
    h.setPointerCapture(e.pointerId);
  };
  h.onpointermove = (e) => {
    if (h.hasPointerCapture(e.pointerId))
      d.style.transform = "translateY(" + Math.max(0, e.clientY - y) + "px)";
  };
  h.onpointerup = (e) => {
    d.style.transform = "";
    if (e.clientY - y > 75) closeModal();
  };
}

d.addEventListener("click", (e) => {
  if (e.target === d) closeModal();
});

function closeModal() {
  const v = $("#exVideo");
  if (v) v.pause();
  if (d.open) d.close();
}
d.addEventListener("close", () => {
  const v = $("#exVideo");
  if (v) v.pause();
  const awV = $("#awLiveVideo");
  if (awV && play && !reduce.matches) awV.play().catch(() => {});
  durationDraft = null;
  if (lastSheetTrigger && lastSheetTrigger.isConnected) {
    lastSheetTrigger.focus({ preventScroll: true });
  }
  lastSheetTrigger = null;
});

function muscleLabel(m) {
  return LIB_DATA?.MUSCLES_VI?.[m] || m;
}
function equipLabel(eq) {
  return LIB_DATA?.EQUIPMENT_VI?.[eq] || eq;
}

function lastPerfFor(eid) {
  const rows = [
    ...state.logs.flatMap((x) => x.results || []),
    ...(state.active?.results || []),
  ].reverse();
  return rows.find(
    (r) =>
      r.exerciseId === eid ||
      r.i === eid ||
      (typeof r.i === "number" && LIB_DATA?.LEGACY_MAP?.[r.i] === eid),
  );
}

/* ==================== Exercise Detail Sheet ==================== */
function playPauseSvg(isPlaying) {
  return isPlaying
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4c0 .7.8 1.1 1.4.7l11.2-7.2c.5-.3.5-1.1 0-1.4L8.4 4.1C7.8 3.7 7 4.1 7 4.8z"/></svg>`;
}

function getAddedExercisesForDate(dateStr) {
  const list = state.flags?.[dateStr + ":addedExercises"];
  return Array.isArray(list) ? list : [];
}

function addExerciseToSelectedSession(eid) {
  const targetDate = selected || today;
  const p = profile();
  const sess = planned(p, targetDate);
  const btnEl = $("#addToWorkoutBtn");
  if (sess?.isRestDay || sess?.blocked) {
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = `Ngày nghỉ (${short(targetDate)})`;
    }
    showToast(`Ngày ${short(targetDate)} là ngày nghỉ — không thể thêm bài vào buổi tập`);
    return;
  }
  const existing = getAddedExercisesForDate(targetDate);
  const alreadyInPlan = sess?.ids?.includes(eid) || existing.includes(eid);
  if (alreadyInPlan) {
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = `✓ Đã có trong buổi ${short(targetDate)}`;
    }
    showToast(`Bài tập đã có trong buổi ${short(targetDate)}`);
    return;
  }
  state.flags ??= {};
  state.flags[targetDate + ":addedExercises"] = [...existing, eid];
  save();
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.classList.remove("red");
    btnEl.classList.add("done");
    btnEl.textContent = `✓ Đã thêm vào buổi ${short(targetDate)}`;
  }
  const exObj = resolveEx(eid);
  showToast(`✓ Đã thêm ${exObj.name_vi} vào buổi ${short(targetDate)}`);
}

function demo(idOrIdx, live = false) {
  index = idOrIdx;
  const exObj = resolveEx(idOrIdx);
  const eid = exObj.id;
  const a = state.active;
  const p = profile();
  const targetDate = selected || today;
  const sess = !live ? planned(p, targetDate) : a;
  const addedList = getAddedExercisesForDate(targetDate);
  const inSession =
    sess?.ids?.includes(eid) ||
    sess?.ids?.includes(idOrIdx) ||
    addedList.includes(eid);
  const setsCount = sess?.counts?.[eid] ?? sess?.counts?.[idOrIdx] ?? 3;
  const targetReps =
    sess?.repRanges?.[eid]?.join("–") ||
    (exObj.logging_type === "seconds"
      ? "20–30 giây"
      : exObj.logging_type === "minutes"
        ? "5–10 phút"
        : "8–12 lần");
  const restS = sess?.rests?.[eid] ?? sess?.rests?.[idOrIdx] ?? 90;

  const hasRig = typeof RIG !== "undefined" && RIG.has(eid);
  const hasVideo = !!exObj.media?.video && !forceRig;
  const last = lastPerfFor(eid);
  const dp = doubleProgressionV2(eid, state.logs, {
    targetReps: sess?.repRanges?.[eid] || [8, 12],
    fatigued: !!state.flags[today],
    pain: !!state.flags[today + ":pain"],
  });

  const primLabels = exObj.primary_muscles.map(muscleLabel);
  const primTags = exObj.primary_muscles
    .map((m) => `<span class="subpill prio">Chính: ${esc(muscleLabel(m))}</span>`)
    .join("");
  const secTags = exObj.secondary_muscles
    .map((m) => `<span class="subpill sec">Phụ: ${esc(muscleLabel(m))}</span>`)
    .join("");
  const eqText = exObj.equipment_all.length
    ? exObj.equipment_all.map(equipLabel).join(" + ")
    : "Không cần dụng cụ";
  const metaHeadline = `${primLabels[0] || "Toàn thân"} · ${eqText}`;

  const showSwapBtn =
    !live &&
    inSession &&
    !state.active &&
    !daily(targetDate) &&
    replaceCandidatesV2(eid, sess, p).length > 0;

  const body = `
    <div class="ex-detail-meta">
      <strong class="ex-meta-headline">${esc(metaHeadline)}</strong>
      <small>${esc(exObj.name_en)} · ${setsCount} hiệp · ${targetReps} · Nghỉ ${restS}s</small>
    </div>
    <div class="player-wrap" id="playerBox">
      <span class="phase-pill" id="phaseTag">${reduce.matches ? "Tĩnh (Giảm chuyển động)" : phaseNameAt(0)}</span>
      <div id="playerStage" style="width:100%;height:100%"></div>
    </div>
    <div class="scrub-row">
      <button type="button" id="pause" class="scrub-play-btn" onclick="togglePlay()" aria-label="${play ? "Tạm dừng" : "Phát mẫu"}">${playPauseSvg(play)}</button>
      <small id="timeLbl">0.0s</small>
      <input type="range" id="scrubber" min="0" max="4" step="0.05" value="0" aria-label="Thanh thời gian động tác"/>
      <small id="durLbl">4.0s</small>
    </div>
    <div class="ctrl-bar">
      <button type="button" id="spdBtn" onclick="toggleSpeed()">${speed === 1 ? "1×" : "0.5×"}</button>
      ${exObj.per_side ? `<button type="button" id="sideBtn" onclick="toggleMirror()">${mirrorSide ? "Bên phải" : "Bên trái"}</button>` : ""}
      <button type="button" onclick="toggleFullscreen()">Toàn màn hình</button>
    </div>
    ${live ? logger(idOrIdx) : ""}
    <div class="badges">${primTags}${secTags}</div>
    <div class="body-dual">
      ${bodyMapSvg(exObj.primary_muscles, exObj.secondary_muscles, false)}
      ${bodyMapSvg(exObj.primary_muscles, exObj.secondary_muscles, true)}
    </div>
    <div class="info-box">
      <b>Kỹ thuật thực hiện</b>
      <ol class="steps-ol">${exObj.phase_vi.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <small><b>Nhịp thở:</b> ${esc(exObj.breathing_vi)}</small>
    </div>
    <div class="alert-box">
      <b>⚠ Lỗi cần tránh:</b> ${esc(exObj.mistakes_vi)}
    </div>
    <div class="info-box">
      <div class="row">
        <b>Thành tích & Tăng tải kép</b>
        <span class="subpill ${dp.state === "consider_increase" ? "ok" : dp.state === "stop" ? "prio" : ""}">${esc(dp.label)}</span>
      </div>
      <small>${last ? `Lần trước: ${last.kg != null ? last.kg + " kg × " : ""}${last.reps} ${exObj.logging_type === "seconds" ? "giây" : exObj.logging_type === "minutes" ? "phút" : "lần"}${last.rir != null ? " · RIR " + last.rir : ""}` : "Chưa có lịch sử bài này."} — ${esc(dp.reason)}</small>
    </div>
    ${
      live || state.active
        ? `<div class="flex" style="margin-top:12px">
            ${btn("Quay lại hiệp hiện tại", "closeModal();resumeWorkout()", "red")}
          </div>`
        : `<div class="ex-detail-actions" style="margin-top:12px">
            ${
              sess?.isRestDay || sess?.blocked
                ? `<button type="button" id="addToWorkoutBtn" class="btn" disabled>Ngày nghỉ (${short(targetDate)})</button>`
                : inSession
                  ? `<button type="button" id="addToWorkoutBtn" class="btn done" disabled>✓ Đã có trong buổi ${short(targetDate)}</button>`
                  : `<button type="button" id="addToWorkoutBtn" class="btn red" onclick="addExerciseToSelectedSession('${esc(eid)}')">Thêm vào buổi tập</button>`
            }
            <div class="flex" style="margin-top:8px">
              ${showSwapBtn ? btn("Đổi bài", `openSwapSheet('${esc(eid)}')`, "") : ""}
              ${btn(inSession ? "Bắt đầu tập" : "Tập bài này", inSession ? "closeModal();start()" : `closeModal();startSingle('${esc(eid)}')`, "ghost")}
            </div>
          </div>`
    }
  `;

  show(exObj.name_vi, body);
  mountPlayer(exObj, hasRig, hasVideo);
}

function mountPlayer(exObj, hasRig, hasVideo) {
  const stage = $("#playerStage");
  const scrub = $("#scrubber");
  const timeLbl = $("#timeLbl");
  const durLbl = $("#durLbl");
  const phaseTag = $("#phaseTag");
  if (!stage) return;

  const videoSrc =
    exObj.per_side && mirrorSide && exObj.media?.video_right
      ? exObj.media.video_right
      : exObj.per_side && exObj.media?.video_left
        ? exObj.media.video_left
        : exObj.media?.video;
  const posterSrc =
    exObj.per_side && mirrorSide && exObj.media?.poster_right
      ? exObj.media.poster_right
      : exObj.per_side && exObj.media?.poster_left
        ? exObj.media.poster_left
        : exObj.media?.poster;

  const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
  const useVideo =
    hasVideo &&
    !!videoSrc &&
    (!mirrorSide || !!exObj.media?.video_right) &&
    !reduce.matches;
  if (useVideo) {
    stage.innerHTML = `<video id="exVideo" src="${esc(videoSrc)}" poster="${esc(posterSrc || "")}" muted loop playsinline autoplay preload="auto"></video>`;
    const v = $("#exVideo");
    const awV = $("#awLiveVideo");
    if (awV) awV.pause();
    v.playbackRate = speed;
    let vidDur = 4.0;
    const syncDuration = () => {
      if (Number.isFinite(v.duration) && v.duration > 0) {
        vidDur = v.duration;
        if (scrub) scrub.max = vidDur.toFixed(2);
        if (durLbl) durLbl.textContent = vidDur.toFixed(1) + "s";
      }
    };
    v.onloadedmetadata = syncDuration;
    v.ondurationchange = syncDuration;
    v.onerror = () => {
      mountPlayer(exObj, hasRig, false);
    };
    if (play) v.play().catch(() => {});
    else v.pause();
    v.ontimeupdate = () => {
      if (!v.isConnected) return;
      animTime = v.currentTime || 0;
      const cur = vidDur > 0 ? Math.min(animTime, vidDur) : animTime;
      if (scrub) scrub.value = cur.toFixed(2);
      if (timeLbl) timeLbl.textContent = cur.toFixed(1) + "s";
      if (phaseTag) phaseTag.textContent = phaseNameAt((cur / Math.max(0.1, vidDur)) * 4);
    };
    if (scrub) {
      scrub.oninput = () => {
        const valT = Math.max(0, Math.min(vidDur, +scrub.value || 0));
        v.currentTime = valT;
        animTime = valT;
        if (timeLbl) timeLbl.textContent = valT.toFixed(1) + "s";
        if (phaseTag) phaseTag.textContent = phaseNameAt((valT / Math.max(0.1, vidDur)) * 4);
      };
    }
    return;
  }

  if (scrub) scrub.max = "4";
  if (durLbl) durLbl.textContent = "4.0s";

  if (reduce.matches || (!hasRig && posterSrc)) {
    if (posterSrc && (!mirrorSide || !!exObj.media?.poster_right)) {
      stage.innerHTML = `<img src="${esc(posterSrc)}" alt="${esc(exObj.name_vi)}" style="width:100%;height:100%;object-fit:contain"/>`;
    } else if (hasRig) {
      stage.innerHTML = RIG.render(exObj.id, 1.5, {
        mirror: mirrorSide,
        label: exObj.name_vi,
      });
    }
    if (phaseTag) {
      phaseTag.textContent = reduce.matches
        ? "Tĩnh (Giảm chuyển động)"
        : isOffline
          ? "Ảnh ngoại tuyến"
          : "Ảnh minh họa";
    }
    return;
  }

  const drawRigAt = (t) => {
    animTime = ((t % 4) + 4) % 4;
    if (hasRig) {
      stage.innerHTML = RIG.render(exObj.id, animTime, {
        mirror: mirrorSide,
        label: exObj.name_vi,
      });
    } else if (posterSrc) {
      stage.innerHTML = `<img src="${esc(posterSrc)}" alt="${esc(exObj.name_vi)}" style="width:100%;height:100%;object-fit:contain"/>`;
    }
    if (scrub) scrub.value = animTime.toFixed(2);
    if (timeLbl) timeLbl.textContent = animTime.toFixed(1) + "s";
    if (phaseTag) {
      phaseTag.textContent = isOffline
        ? `Ngoại tuyến · ${phaseNameAt(animTime)}`
        : phaseNameAt(animTime);
    }
  };

  drawRigAt(animTime);
  if (scrub) {
    scrub.oninput = () => {
      play = false;
      const pBtn = $("#pause");
      if (pBtn) {
        pBtn.innerHTML = playPauseSvg(false);
        pBtn.setAttribute("aria-label", "Phát mẫu");
      }
      drawRigAt(+scrub.value);
    };
  }

  let lastTs = 0;
  function step(now) {
    if (!d.open || !stage.isConnected) return;
    if (play && !document.hidden && !$("#exVideo") && now - lastTs > 36) {
      let dt = lastTs ? Math.min(80, now - lastTs) / 1000 : 0;
      lastTs = now;
      drawRigAt(animTime + dt * speed);
    } else if (!play) {
      lastTs = now;
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function togglePlay() {
  play = !play;
  const pBtn = $("#pause");
  if (pBtn) {
    pBtn.innerHTML = playPauseSvg(play);
    pBtn.setAttribute("aria-label", play ? "Tạm dừng" : "Phát mẫu");
  }
  const v = $("#exVideo");
  if (v) {
    if (play) v.play().catch(() => {});
    else v.pause();
  }
}

function toggleSpeed() {
  speed = speed === 1 ? 0.5 : 1;
  if ($("#spdBtn")) $("#spdBtn").textContent = speed === 1 ? "1×" : "0.5×";
  const v = $("#exVideo");
  if (v) v.playbackRate = speed;
}

function toggleMirror() {
  mirrorSide = !mirrorSide;
  const exObj = resolveEx(index);
  mountPlayer(
    exObj,
    typeof RIG !== "undefined" && RIG.has(exObj.id),
    !!exObj.media?.video && !forceRig,
  );
  if ($("#sideBtn"))
    $("#sideBtn").textContent = mirrorSide ? "Bên phải" : "Bên trái";
}

function toggleFullscreen() {
  const el = $("#playerBox");
  if (!el) return;
  if (document.fullscreenElement) document.exitFullscreen?.();
  else if (el.requestFullscreen)
    el.requestFullscreen().catch(() => d.requestFullscreen?.());
  else d.requestFullscreen?.();
}

/* ==================== Exercise List & Replacement ==================== */
function list(ids, ordered = false) {
  if (!ids?.length) return `<p class="muted" style="padding:12px 0">Chưa có bài tập phù hợp.</p>`;
  const sess = state.active || planned(profile(), selected);
  return (
    `<div class="ex-list">` +
    ids
      .map((id, idx) => {
        const e = resolveEx(id);
        const musTxt =
          e.primary_muscles.map(muscleLabel).join(", ") ||
          names[e.legacyIdx] ||
          "";
        const eqTxt = e.equipment_all.length
          ? e.equipment_all.map(equipLabel).join(" · ")
          : "Không tạ";
        const setsInfo = sess?.counts?.[e.id]
          ? `${sess.counts[e.id]} hiệp × ${sess.repRanges?.[e.id]?.join("–") || sess.targetReps?.[e.id] || 10}`
          : "";
        return `<button type="button" class="item" onclick="demo('${esc(e.id)}')">${ordered ? `<span class="ord">${idx + 1}</span>` : ""}${renderThumb(e)}<span><b>${esc(e.name_vi)}</b><small>${setsInfo ? esc(setsInfo) + " · " : ""}${esc(musTxt)} · ${esc(eqTxt)}</small></span>›</button>`;
      })
      .join("") +
    `</div>`
  );
}

function openSwapSheet(eid) {
  const p = profile();
  const sess = planned(p, selected);
  const cands = replaceCandidatesV2(eid, sess, p);
  const orig = resolveEx(eid);
  show(
    "Đổi bài · " + orig.name_vi,
    (cands.length
      ? `<p><small>Bài tương đương cùng nhóm cơ, đủ thiết bị và vừa quỹ ${p.min} phút:</small></p><div class="ex-list">` +
        cands
          .map(
            (c) =>
              `<button type="button" class="item" onclick="applySwap('${esc(eid)}','${esc(c.id)}')">${renderThumb(c)}<span><b>${esc(c.name_vi)}</b><small>${esc(c.primary_muscles.map(muscleLabel).join(", "))} · ${esc(c.equipment_all.map(equipLabel).join(" + ") || "Không tạ")}</small></span>Chọn</button>`,
          )
          .join("") +
        `</div>`
      : `<div class="alert-box">Chưa có bài thay thế phù hợp với thiết bị và quỹ ${p.min} phút.</div>`) +
      btn("Quay lại", `demo('${esc(eid)}')`, "wide"),
  );
}

function applySwap(fromId, toId) {
  state.change ??= {};
  const pid = profile().id || "initial";
  if (!state.change[selected] || state.change[selected].plan !== pid) {
    state.change[selected] = { plan: pid, pairs: [] };
  }
  state.change[selected].pairs.push([fromId, toId]);
  refresh();
}

/* ==================== Instant Native Tab Navigation ==================== */
function go(i) {
  page = i;
  if (state.active && !workoutMinimized) {
    workoutMinimized = true;
  }
  render();
  scrollTo(0, 0);
}

/* ==================== Body Focus Wizard & Config ==================== */
let wiz = null;

function initWizFromProfile() {
  const p = normalizeProfileV2(profile());
  wiz = {
    step: 1,
    goal: profile().goal || "Tăng cơ",
    focus: p.focus || "v_taper",
    customMuscles: Array.isArray(profile().customMuscles)
      ? [...profile().customMuscles]
      : [],
    environment: p.environment || "gym",
    equipment: [...(p.equipment || [])],
    split: p.split || "auto",
    days: [...(p.days || [0, 1, 2, 4, 5])],
    min: p.min || 45,
    time: p.time || "18:00",
    level: profile().level || "Trung cấp",
    rest: p.rest ?? "",
    avoidIds: [...(p.avoidIds || [])],
    specialCondition: !!p.specialCondition,
    shoulderFatigued: !!p.shoulderFatigued,
    rearMap: false,
  };
}

function bodyFocusWizard(step = 1) {
  if (state.active)
    return show(
      "Đang có buổi tập",
      "Kết thúc buổi hiện tại trước khi đổi lịch." +
        btn("Mở buổi tập", "closeModal();start()", "wide red"),
    );
  if (!wiz || step === 0) initWizFromProfile();
  if (step >= 1) wiz.step = step;

  const goals = [
    "Tăng sức mạnh",
    "Tăng cơ",
    "Giảm mỡ",
    "Duy trì vóc dáng",
    "Tái cấu trúc hình thể",
    "Cải thiện thể lực",
  ];
  const goalIcons = {
    "Tăng sức mạnh":
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
    "Tăng cơ":
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M7 9l5-5 5 5M5 17h14"/></svg>',
    "Giảm mỡ":
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c2.5 3.2 5 6 5 9.5a5 5 0 1 1-10 0c0-1.9.9-3.6 2-5.1 0 1.6 1 2.6 2 2.6 0-2.5.4-4.7 1-7z"/></svg>',
    "Duy trì vóc dáng":
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/></svg>',
    "Tái cấu trúc hình thể":
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M12 4v16M7 7l10 10"/></svg>',
    "Cải thiện thể lực":
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
  };
  const focuses = Object.entries(LIB_DATA.FOCUS_PRESETS);
  const envs = Object.entries(LIB_DATA.ENVIRONMENTS);
  const allMuscles = [
    "chest",
    "upper_chest",
    "front_delts",
    "side_delts",
    "rear_delts",
    "lats",
    "mid_back",
    "biceps",
    "triceps",
    "core",
    "glutes",
    "quads",
    "hamstrings",
    "calves",
  ];

  let html = `<div class="wiz-head">
    <div class="wiz-head-top">
      ${wiz.step > 1 ? `<button type="button" class="wiz-back" aria-label="Quay lại bước trước" onclick="bodyFocusWizard(${wiz.step - 1})">←</button>` : '<span class="wiz-back-spacer" aria-hidden="true"></span>'}
      <span class="wiz-step-num">${wiz.step}/5</span>
    </div>
    <div class="wiz-progress-track" role="progressbar" aria-valuenow="${wiz.step}" aria-valuemin="1" aria-valuemax="5">
      <div class="wiz-progress-fill" style="transform:scaleX(${wiz.step / 5})"></div>
    </div>
  </div>`;

  if (wiz.step === 1) {
    html +=
      `<h3 class="wiz-title">Bạn muốn tập để làm gì?</h3><div class="wiz-radio-list" role="radiogroup" aria-label="Mục tiêu chính">` +
      goals
        .map((g) => {
          const selected = wiz.goal === g;
          const desc =
            LIB_DATA.RULES.goals[LIB_DATA.GOAL_MAP_V1_TO_V2[g]] || "";
          return `<button type="button" role="radio" aria-checked="${selected}" class="wiz-radio-row ${selected ? "on" : ""}" onclick="wiz.goal='${g}';bodyFocusWizard(1)">
            <span class="wiz-radio-ico">${goalIcons[g] || ""}</span>
            <span class="wiz-radio-body"><b>${esc(g)}</b><small>${esc(desc)}</small></span>
            <span class="wiz-radio-circle" aria-hidden="true"><span class="wiz-radio-dot"></span></span>
          </button>`;
        })
        .join("") +
      `</div>` +
      btn("Tiếp tục", "bodyFocusWizard(2)", "wide red");
  } else if (wiz.step === 2) {
    html +=
      `<h3 class="wiz-title">Hình thể mong muốn</h3><div class="card-grid">` +
      focuses
        .map(
          ([k, f]) =>
            `<button type="button" class="choice-card ${wiz.focus === k ? "on" : ""}" onclick="wiz.focus='${k}';if('${k}'!=='custom')wiz.customMuscles=[...LIB_DATA.FOCUS_PRESETS['${k}'].muscles];wiz.limitMsg='';bodyFocusWizard(2)"><b>${esc(f.label)}</b><small>${esc(f.desc)}</small></button>`,
        )
        .join("") +
      `</div><div class="flex">${btn("← Quay lại", "bodyFocusWizard(1)")}${btn("Tiếp tục", "bodyFocusWizard(3)", "red")}</div>`;
  } else if (wiz.step === 3) {
    const activeMus =
      wiz.focus === "custom"
        ? wiz.customMuscles
        : LIB_DATA.FOCUS_PRESETS[wiz.focus]?.muscles || [];
    html += `<div class="wiz-focus-head">
        <div>
          <h3 class="wiz-title" style="margin:0">Nhóm cơ ưu tiên</h3>
          <p class="muted" style="margin:2px 0 0">Chọn tối đa 3 nhóm</p>
        </div>
        <span class="wiz-counter ${activeMus.length >= 3 ? "full" : ""}" id="wizCounter">${activeMus.length}/3</span>
      </div>
      <div id="wizMap" class="body-dual">
        <div class="body-dual-col">
          <span class="body-dual-lbl">Mặt trước</span>
          ${bodyMapSvg(activeMus, [], false, true)}
        </div>
        <div class="body-dual-col">
          <span class="body-dual-lbl">Mặt sau</span>
          ${bodyMapSvg(activeMus, [], true, true)}
        </div>
      </div>
      <div class="muscle-chips" id="wizChips">
        ${activeMus.length ? activeMus.map((m) => `<button type="button" class="muscle-chip" onclick="wizRemoveMuscle('${m}')" aria-label="Bỏ chọn ${esc(muscleLabel(m))}">${esc(muscleLabel(m))} <span aria-hidden="true">×</span></button>`).join("") : '<span class="muted">Phân bổ cân đối toàn thân</span>'}
      </div>
      ${wiz.limitMsg ? `<p class="wiz-limit-msg" id="wizLimitMsg" role="alert">${esc(wiz.limitMsg)}</p>` : ""}
      <div class="muscle-text-grid" role="group" aria-label="Danh sách nhóm cơ">
        ${allMuscles.map((m) => {
          const sel = activeMus.includes(m);
          return `<button type="button" class="muscle-text-btn ${sel ? "on" : ""}" data-muscle="${m}" aria-pressed="${sel}" onclick="wizToggleMuscle('${m}')">${esc(muscleLabel(m))}</button>`;
        }).join("")}
      </div>
      <div class="flex" style="margin-top:14px">${btn("← Quay lại", "bodyFocusWizard(2)")}${btn("Tiếp tục", "bodyFocusWizard(4)", "red")}</div>`;
  } else if (wiz.step === 4) {
    const allEqKeys = Object.keys(LIB_DATA.EQUIPMENT_VI);
    html += `<h3 class="wiz-title">Môi trường, thiết bị & lịch tuần</h3>
      <div class="env-bar">${envs.map(([k, e]) => `<button type="button" class="${wiz.environment === k ? "on" : ""}" onclick="wizSelectEnv('${k}')">${esc(e.label)}</button>`).join("")}</div>
      <div class="flex" style="margin-top:8px">
        <label>Phút/buổi<input type="number" id="wMin" value="${wiz.min}" min="10" max="90" onchange="wiz.min=+this.value"></label>
        <label>Kinh nghiệm<select id="wLvl" onchange="wiz.level=this.value">${["Mới tập", "Trung cấp", "Nâng cao"].map((x) => `<option ${wiz.level === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      </div>
      <label>Kiểu chia lịch<select id="wSplit" onchange="wiz.split=this.value">${Object.entries(LIB_DATA.SPLITS).map(([k, v]) => `<option value="${k}" ${wiz.split === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
      <div class="grid">${dow.map((s, i) => `<button type="button" class="${wiz.days.includes(i) ? "red" : ""}" onclick="wizToggleDay(${i})">${s}</button>`).join("")}</div>
      <details><summary>Thiết bị có sẵn (${wiz.equipment.length})</summary><div class="chips" style="margin-top:8px">${allEqKeys.map((eq) => `<button type="button" class="pill ${wiz.equipment.includes(eq) ? "on" : ""}" onclick="wizToggleEq('${eq}')">${esc(LIB_DATA.EQUIPMENT_VI[eq])}</button>`).join("")}</div></details>
      <label class="check"><input type="checkbox" ${wiz.specialCondition ? "checked" : ""} onchange="wiz.specialCondition=this.checked">Đang chấn thương / mang thai / hạn chế vận động chưa đánh giá</label>
      <div class="flex">${btn("← Quay lại", "bodyFocusWizard(3)")}${btn("Xem trước lịch →", "bodyFocusWizard(5)", "red")}</div>`;
  } else {
    const tempPlan = {
      goal: wiz.goal,
      focus: wiz.focus,
      customMuscles: wiz.customMuscles,
      environment: wiz.environment,
      equipment: wiz.equipment,
      split: wiz.split,
      days: wiz.days,
      min: Math.max(10, Math.min(90, wiz.min || 45)),
      time: wiz.time,
      level: wiz.level,
      avoidIds: wiz.avoidIds,
      specialCondition: wiz.specialCondition,
    };
    const wk = planWeekV2(tempPlan, state.logs);
    html +=
      `<h3 class="wiz-title">Xem trước lịch tập</h3>` +
      (wk.splitMismatch
        ? `<div class="alert-box">${esc(wk.splitMismatch)}</div>`
        : "") +
      `<div class="flat-group">` +
      wk.days
        .map((day) =>
          day.isRestDay
            ? `<div class="flat-row"><span><b>${day.dayName}</b></span><small>${esc(day.kind)}</small></div>`
            : `<div class="flat-row"><div style="min-width:0"><b>${day.dayName} · ${esc(day.kind)}</b><br><small>${day.ids.map((id) => DB_MAP[id]?.name_vi || id).join(" · ") || esc(day.reason || "Chưa đủ thiết bị")}</small></div><small style="flex:none">${day.queue.length} hiệp · ${Math.ceil(day.seconds / 60)}′</small></div>`,
        )
        .join("") +
      `</div><div class="flex">${btn("← Sửa lại", "bodyFocusWizard(4)")}${btn("✓ Lưu lịch tập", "saveWizardPlan()", "red")}</div>`;
  }

  show("Cá nhân hóa hình thể", html);
  if ($("#wizMap")) {
    $("#wizMap").onclick = (e) => {
      const mus = e.target.dataset?.m;
      if (!mus) return;
      wizToggleMuscle(mus);
    };
  }
}

function wizToggleMuscle(mus) {
  if (!wiz) return;
  const current =
    wiz.focus === "custom"
      ? [...wiz.customMuscles]
      : [...(LIB_DATA.FOCUS_PRESETS[wiz.focus]?.muscles || [])];
  const idx = current.indexOf(mus);
  if (idx >= 0) {
    current.splice(idx, 1);
    wiz.focus = "custom";
    wiz.customMuscles = current;
    wiz.limitMsg = "";
    bodyFocusWizard(3);
  } else if (current.length < 3) {
    current.push(mus);
    wiz.focus = "custom";
    wiz.customMuscles = current;
    wiz.limitMsg = "";
    bodyFocusWizard(3);
  } else {
    wiz.limitMsg =
      "Bạn đã chọn tối đa 3 nhóm cơ. Hãy bỏ chọn 1 nhóm trước khi thêm nhóm mới.";
    bodyFocusWizard(3);
    requestAnimationFrame(() => {
      const chips = $("#wizChips");
      const counter = $("#wizCounter");
      [chips, counter].forEach((el) => {
        if (!el) return;
        el.classList.remove("bm-shake-x");
        void el.offsetWidth;
        el.classList.add("bm-shake-x");
      });
    });
  }
}

function wizRemoveMuscle(mus) {
  if (!wiz) return;
  const current =
    wiz.focus === "custom"
      ? [...wiz.customMuscles]
      : [...(LIB_DATA.FOCUS_PRESETS[wiz.focus]?.muscles || [])];
  const idx = current.indexOf(mus);
  if (idx >= 0) {
    current.splice(idx, 1);
    wiz.focus = "custom";
    wiz.customMuscles = current;
    wiz.limitMsg = "";
    bodyFocusWizard(3);
  }
}

function wizSelectEnv(envKey) {
  wiz.environment = envKey;
  wiz.equipment = [...(LIB_DATA.ENVIRONMENTS[envKey]?.default_equipment || [])];
  bodyFocusWizard(4);
}
function wizToggleDay(i) {
  const idx = wiz.days.indexOf(i);
  if (idx >= 0 && wiz.days.length > 1) wiz.days.splice(idx, 1);
  else if (idx < 0 && wiz.days.length < 6) wiz.days.push(i);
  wiz.days.sort((a, b) => a - b);
  bodyFocusWizard(4);
}
function wizToggleEq(eq) {
  const idx = wiz.equipment.indexOf(eq);
  if (idx >= 0) wiz.equipment.splice(idx, 1);
  else wiz.equipment.push(eq);
  bodyFocusWizard(4);
}
function saveWizardPlan() {
  const next = {
    id: uid(),
    key: dateKey(),
    goal: wiz.goal,
    focus: wiz.focus,
    customMuscles: [...wiz.customMuscles],
    environment: wiz.environment,
    equipment: [...wiz.equipment],
    split: wiz.split,
    days: [...wiz.days],
    min: Math.max(10, Math.min(90, wiz.min || 45)),
    time: wiz.time || "18:00",
    level: wiz.level,
    gear: LIB_DATA.ENVIRONMENTS[wiz.environment]?.label || "Gym & Máy",
    avoid: [],
    avoidIds: [...wiz.avoidIds],
    specialCondition: !!wiz.specialCondition,
  };
  state.plans.push(next);
  selected = dateKey();
  refresh();
}

function config() {
  let p = profile();
  const np = normalizeProfileV2(p);
  if (state.active)
    return show(
      "Đang có buổi tập",
      "Kết thúc buổi hiện tại trước khi đổi lịch." +
        btn("Mở buổi tập", "closeModal();start()", "wide red"),
    );
  const envLabels = ["Không cần tạ", "Tạ đơn", "Gym & Máy", "Calisthenics"];
  const currentGear =
    p.gear ||
    (np.environment === "gym"
      ? "Gym & Máy"
      : np.environment === "calisthenics"
        ? "Calisthenics"
        : np.equipment.includes("db")
          ? "Tạ đơn"
          : "Không cần tạ");
  const allEqKeys = Object.keys(LIB_DATA.EQUIPMENT_VI);
  const allEqLabels = allEqKeys.map((k) => LIB_DATA.EQUIPMENT_VI[k]);
  const goals = [
    "Duy trì",
    "Tăng cơ",
    "Giảm mỡ",
    "Tái cấu trúc hình thể",
    "Sức mạnh",
    "Thể lực",
  ];
  const focusKeys = Object.keys(LIB_DATA.FOCUS_PRESETS);

  form(
    "Kế hoạch cá nhân",
    sel("goal", "Mục tiêu", goals, goals.includes(p.goal) ? p.goal : "Tăng cơ") +
      `<label>Định hướng hình thể<select id="focusSel">${focusKeys.map((k) => `<option value="${k}" ${np.focus === k ? "selected" : ""}>${esc(LIB_DATA.FOCUS_PRESETS[k].label)}</option>`).join("")}</select></label>` +
      `<label>Kiểu chia lịch<select id="splitSel">${Object.entries(LIB_DATA.SPLITS).map(([k, v]) => `<option value="${k}" ${np.split === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>` +
      '<div class="flex"><label>Giờ tập<input type="time" required id="at" value="' +
      (p.time || "18:00") +
      '"></label>' +
      num("mins", "Phút · 10–90", p.min, 10, 90, 1, true) +
      "</div><div class='chips'>" +
      [15, 30, 45, 60]
        .map((t) => btn(t + " phút", "$('#mins').value=" + t))
        .join("") +
      "</div><h3>Ngày tập trong tuần</h3><div class='grid'>" +
      checks("days", dow, p.days) +
      "</div>" +
      sel(
        "level",
        "Kinh nghiệm",
        ["Mới tập", "Trung cấp", "Nâng cao"],
        p.level || "Trung cấp",
      ) +
      sel(
        "gear",
        "Môi trường / Thiết bị",
        envLabels,
        envLabels.includes(currentGear) ? currentGear : "Gym & Máy",
      ) +
      num("rest", "Nghỉ (giây) · trống để theo bài", p.rest, 15, 300, 1) +
      `<details><summary>Thiết bị chi tiết (${np.equipment.length})</summary>${checks("eq", allEqLabels, np.equipment, allEqKeys)}</details>` +
      "<details><summary>Bài cần tránh</summary>" +
      checks(
        "avoid",
        DB.map((e) => e.name_vi),
        np.avoidIds,
        DB.map((e) => e.id),
      ) +
      "</details><details><summary>Mục tiêu dinh dưỡng & nước · tùy chọn</summary>" +
      ["kcal", "protein", "carbs", "fat", "water", "steps"]
        .map((k, i) =>
          num(
            k,
            [
              "Năng lượng (kcal)",
              "Protein (g)",
              "Carbs (g)",
              "Fat (g)",
              "Nước (ml)",
              "Bước chân",
            ][i],
            p[k],
            1,
            100000,
          ),
        )
        .join("") +
      "</details><label class='check'><input type='checkbox' id='specCond' " +
      (np.specialCondition ? "checked" : "") +
      ">Có chấn thương / mang thai / hạn chế chưa đánh giá</label>" +
      "<small>Dữ liệu chỉ lưu cục bộ trên trình duyệt này.</small>",
    () => {
      const gVal = val("gear");
      const env =
        gVal === "Gym & Máy"
          ? "gym"
          : gVal === "Calisthenics"
            ? "calisthenics"
            : "home";
      let eqChecked = checkedStr("eq");
      if (gVal !== currentGear) {
        eqChecked =
          env === "gym"
            ? [...LIB_DATA.ENVIRONMENTS.gym.default_equipment]
            : env === "calisthenics"
              ? [...LIB_DATA.ENVIRONMENTS.calisthenics.default_equipment]
              : gVal === "Tạ đơn"
                ? ["wall", "chair", "db"]
                : ["wall", "chair"];
      }
      let next = {
        goal: val("goal"),
        focus: val("focusSel"),
        customMuscles: [...(np.customMuscles || [])],
        split: val("splitSel"),
        level: val("level"),
        gear: gVal,
        environment: env,
        equipment: eqChecked,
        time: val("at"),
        min: n("mins"),
        rest: n("rest"),
        days: checked("days"),
        avoid: [],
        avoidIds: checkedStr("avoid"),
        specialCondition: $("#specCond").checked,
        id: uid(),
        key: dateKey(),
      };
      for (let k of ["kcal", "protein", "carbs", "fat", "water", "steps"])
        next[k] = n(k);
      if (!next.days.length || next.days.length > 6)
        return alert("Chọn từ 1 tới 6 ngày.");
      let preview = next.days
        .map((j) => {
          let r = planSessionV2(
            next,
            dateKey(j - weekday(dateKey())),
            state.logs,
          );
          return (
            dow[j] +
            " · " +
            r.kind +
            " · " +
            r.queue.length +
            " hiệp: " +
            (r.ids.map((id) => DB_MAP[id]?.name_vi || id).join(" · ") ||
              "Chưa có bài")
          );
        })
        .join("\n");
      if (
        confirm(
          next.goal +
            " · " +
            next.min +
            " phút lúc " +
            next.time +
            "\n" +
            preview +
            "\nLưu lịch này?",
        )
      ) {
        state.plans.push(next);
        selected = dateKey();
        refresh();
      }
    },
    "Xem trước lịch",
  );
  $("#gear").onchange = () => {
    const gVal = val("gear");
    const preset =
      gVal === "Gym & Máy"
        ? LIB_DATA.ENVIRONMENTS.gym.default_equipment
        : gVal === "Calisthenics"
          ? LIB_DATA.ENVIRONMENTS.calisthenics.default_equipment
          : gVal === "Tạ đơn"
            ? ["wall", "chair", "db"]
            : ["wall", "chair"];
    for (let cb of d.querySelectorAll("[name=eq]")) {
      cb.checked = preset.includes(cb.value);
    }
  };
}

function setEnvQuick(envKey) {
  if (state.active) return start();
  const p = profile();
  state.plans.push({
    ...p,
    id: uid(),
    key: dateKey(),
    environment: envKey,
    gear: LIB_DATA.ENVIRONMENTS[envKey]?.label || "Gym & Máy",
    equipment: [...(LIB_DATA.ENVIRONMENTS[envKey]?.default_equipment || [])],
  });
  save();
  render();
}

function setQuickMin(mins) {
  if (state.active) return start();
  const p = profile();
  state.plans.push({
    ...p,
    id: uid(),
    key: dateKey(),
    min: mins,
  });
  save();
  render();
}

/* ==================== Screen 01 · Workout Planner Duration Sheet ==================== */
function renderDurationSheetBody() {
  if (!durationDraft) return "";
  const { dateStr, mins, expanded } = durationDraft;
  const p = profile();
  const basePlanId = p.id || "initial";
  const defaultMin = p.min || 45;
  const baseSession = planSessionForDateV2(p, dateStr, state.logs, {
    overrideMins: defaultMin,
  });
  const draftSession = planSessionForDateV2(p, dateStr, state.logs, {
    overrideMins: mins,
  });
  const diff = diffSessionPlansV2(baseSession, draftSession);
  const isStarted = !!(state.active && state.active.key === dateStr);
  const presets = [20, 30, 45, 60];
  if (!presets.includes(defaultMin)) {
    presets.push(defaultMin);
    presets.sort((a, b) => a - b);
  }

  const keptToShow = expanded ? diff.kept : diff.kept.slice(0, 2);
  const hiddenKeptCount = Math.max(0, diff.kept.length - keptToShow.length);
  const canApply = !isStarted && !draftSession.insufficientTime && !draftSession.isRestDay && !draftSession.blocked;

  let bodyNotice = "";
  if (isStarted) {
    bodyNotice = `<div class="dur-alert" role="status">
      <b>Buổi tập ngày ${esc(short(dateStr))} đã bắt đầu</b>
      <p>Danh sách bài tập và kết quả đã ghi được giữ nguyên, không ghi đè khi đổi thời lượng.</p>
    </div>`;
  } else if (draftSession.isRestDay) {
    bodyNotice = `<div class="dur-alert" role="status">
      <b>Ngày nghỉ theo lịch</b>
      <p>Ngày ${esc(short(dateStr))} hiện là ngày nghỉ. Bạn có thể đổi lịch tuần trong Cài đặt lịch.</p>
    </div>`;
  } else if (draftSession.insufficientTime) {
    bodyNotice = `<div class="dur-alert" role="alert">
      <b>Không đủ thời gian</b>
      <p>${esc(draftSession.insufficientReason)}</p>
    </div>`;
  } else {
    bodyNotice = `
      <div class="dur-summary">
        <div class="dur-count">${diff.baseCount} bài → ${diff.draftCount} bài</div>
        <p>${esc(diff.summaryText)}</p>
      </div>
      <div class="dur-diff-list">
        ${keptToShow
          .map(
            (w) => `<div class="dur-diff-row">
              <span class="dur-ex-name">${esc(DB_MAP[w.id]?.name_vi || resolveEx(w.id).name_vi)}</span>
              <span class="dur-ex-status kept">Giữ ${w.sets} hiệp</span>
            </div>`,
          )
          .join("")}
        ${diff.dropped
          .map(
            (w) => `<div class="dur-diff-row">
              <span class="dur-ex-name dropped">${esc(DB_MAP[w.id]?.name_vi || resolveEx(w.id).name_vi)}</span>
              <span class="dur-ex-status dropped">Bỏ buổi này</span>
            </div>`,
          )
          .join("")}
      </div>
      ${
        diff.kept.length > 2
          ? `<button type="button" class="dur-expand" onclick="toggleDurationExpand()">
              ${expanded ? "Thu gọn danh sách bài giữ lại" : `Xem đủ ${diff.kept.length} bài được giữ lại ›`}
            </button>`
          : ""
      }
    `;
  }

  return `<div class="dur-sheet" data-date="${esc(dateStr)}">
    <div class="dur-context">
      <span class="dur-date">${esc(formatDateLongVi(dateStr))}</span>
      <span class="dur-eyebrow">${esc((baseSession.kind || "Buổi tập").toUpperCase())}</span>
    </div>
    <div class="dur-pills" role="radiogroup" aria-label="Chọn thời lượng buổi tập">
      ${presets
        .map(
          (t) => `<button type="button" role="radio" aria-checked="${mins === t}" class="dur-pill ${mins === t ? "on" : ""}" onclick="setDurationDraftMin(${t})">${t} phút</button>`,
        )
        .join("")}
    </div>
    ${bodyNotice}
    <div class="dur-helper">
      <span>Lịch mặc định vẫn là ${defaultMin} phút.</span>
      <button type="button" class="link-btn" onclick="closeModal();config()">Cài đặt lịch</button>
    </div>
    <button type="button" class="wide red dur-apply-btn" ${canApply ? "" : "disabled"} onclick="commitDurationDraft()">
      Áp dụng riêng ngày ${esc(short(dateStr))}
    </button>
    <button type="button" class="wide ghost" style="margin-top:6px" onclick="durationDraft=null;closeModal()">
      Giữ lịch cũ
    </button>
  </div>`;
}

function openDurationSheet(dateStr = selected, initialMin = null) {
  const p = profile();
  const basePlanId = p.id || "initial";
  const exc = getPlanException(state, dateStr, basePlanId);
  const currentMin = initialMin != null ? Number(initialMin) : (exc?.mins ?? p.min ?? 45);
  durationDraft = {
    dateStr,
    mins: currentMin,
    expanded: false,
  };
  show("Đổi thời lượng", renderDurationSheetBody());
}

function setDurationDraftMin(mins) {
  if (!durationDraft) return;
  durationDraft.mins = Number(mins);
  const body = d.querySelector(".dur-sheet");
  if (body) {
    body.outerHTML = renderDurationSheetBody();
  } else {
    show("Đổi thời lượng", renderDurationSheetBody());
  }
}

function toggleDurationExpand() {
  if (!durationDraft) return;
  durationDraft.expanded = !durationDraft.expanded;
  const body = d.querySelector(".dur-sheet");
  if (body) {
    body.outerHTML = renderDurationSheetBody();
  }
}

function commitDurationDraft() {
  if (!durationDraft) return;
  const { dateStr, mins } = durationDraft;
  if (state.active && state.active.key === dateStr) return;
  const p = profile();
  const basePlanId = p.id || "initial";
  const draftSession = planSessionForDateV2(p, dateStr, state.logs, {
    overrideMins: mins,
  });
  if (draftSession.insufficientTime || draftSession.isRestDay || draftSession.blocked) {
    return;
  }
  if (mins === (p.min || 45)) {
    clearPlanException(state, dateStr, basePlanId);
  } else {
    setPlanException(state, dateStr, basePlanId, mins);
  }
  durationDraft = null;
  save();
  closeModal();
  render();
  showToast(`Đã đổi thời lượng riêng ngày ${short(dateStr)} thành ${mins} phút`);
}

/* ==================== Active Workout — Full-Screen Hevy Sheet & Mini-Player ==================== */
function ensureActiveDrafts(a) {
  if (!a) return;
  a.drafts ??= {};
  for (let idx = 0; idx < a.queue.length; idx++) {
    if (a.drafts[idx]) continue;
    const eid = resolveEx(a.queue[idx]).id;
    const exObj = resolveEx(eid);
    const last = lastPerfFor(eid);
    const defReps =
      last?.reps ||
      a.targetReps?.[eid] ||
      (exObj.logging_type === "seconds"
        ? 25
        : exObj.logging_type === "minutes"
          ? 5
          : 10);
    a.drafts[idx] = {
      kg: last?.kg ?? (exObj.logging_type === "kg_reps" ? "" : null),
      reps: defReps,
      rir: last?.rir ?? 2,
    };
  }
}

function logger(idOrIdx) {
  const a = state.active;
  if (!a) return "";
  const exObj = resolveEx(idOrIdx);
  const eid = exObj.id;
  const last = lastPerfFor(eid);
  const needsKg = exObj.logging_type === "kg_reps";
  const isSec = exObj.logging_type === "seconds";
  const isMin = exObj.logging_type === "minutes";
  const unitLbl = isSec ? "Giây" : isMin ? "Phút" : "Số lần";
  const defVal =
    last?.reps ||
    a.targetReps?.[eid] ||
    (isSec ? 25 : isMin ? 5 : 10);

  return (
    '<div class="flex">' +
    (needsKg
      ? num("kg", "Tạ (kg)", last?.kg ?? "", 0, 600, "any", false)
      : "") +
    num("reps", unitLbl, defVal, 1, 3600, 1, true) +
    num("rir", "RIR", last?.rir ?? 2, 0, 10, 1) +
    "</div>" +
    num(
      "breaks",
      "Nghỉ (giây)",
      a.rests?.[eid] || a.rests?.[idOrIdx] || 75,
      15,
      300,
      1,
      true,
    ) +
    btn("✓ Hoàn thành hiệp", "complete(" + a.count + ")", "wide red")
  );
}

function start(extra = false) {
  let key = dateKey(),
    a = state.active;
  if (!a) {
    if (daily(key) && !extra) return go(3);
    let p = profile();
    let r = planned(p, key, extra ? { slot: "F1" } : {});
    if (r.blocked)
      return show(
        "Lưu ý an toàn",
        `<div class="alert-box">${esc(r.reason)}</div>`,
      );
    if (!r.ids.length) return config();
    state.active = a = {
      ...r,
      id: uid(),
      dailyPlanId: key,
      planId: p.id || "initial",
      extra,
      key,
      count: 0,
      results: [],
      drafts: {},
      start: Date.now(),
      rest: 0,
      status: "in_progress",
      pausedAt: 0,
      paused: 0,
      pausedMs: 0,
    };
  }
  const pAt = a.pausedAt || a.paused || 0;
  if (pAt > 0) {
    a.pausedMs = (a.pausedMs || 0) + Math.max(0, Date.now() - pAt);
    a.pausedAt = 0;
    a.paused = 0;
  }
  a.status = "in_progress";
  ensureActiveDrafts(a);
  workoutMinimized = false;
  if (d.open) closeModal();
  save();
  render();
}

function startSingle(eid) {
  if (state.active) return start();
  const p = profile();
  const exObj = resolveEx(eid);
  const restS = exObj.exercise_type === "main" ? 120 : 75;
  const reps =
    exObj.logging_type === "seconds"
      ? 25
      : exObj.logging_type === "minutes"
        ? 5
        : 10;
  state.active = {
    kind: exObj.name_vi,
    slot: "Single",
    ids: [eid],
    queue: [eid, eid, eid],
    counts: { [eid]: 3 },
    rests: { [eid]: restS },
    targetReps: { [eid]: reps },
    repRanges: { [eid]: [8, 12] },
    seconds: 300,
    id: uid(),
    dailyPlanId: dateKey(),
    planId: p.id || "initial",
    extra: true,
    key: dateKey(),
    count: 0,
    results: [],
    drafts: {},
    start: Date.now(),
    rest: 0,
    status: "in_progress",
    pausedAt: 0,
    paused: 0,
    pausedMs: 0,
  };
  ensureActiveDrafts(state.active);
  workoutMinimized = false;
  save();
  render();
}

function minimizeWorkout() {
  workoutMinimized = true;
  render();
}

function resumeWorkout() {
  if (!state.active) return;
  workoutMinimized = false;
  render();
}

function pauseSession() {
  let a = state.active;
  if (!a) return;
  if (a.pausedAt || a.paused) return resumeFromPause();
  const now = Date.now();
  a.pausedAt = now;
  a.paused = now;
  a.status = "paused";
  save();
  render();
}

function resumeFromPause() {
  let a = state.active;
  if (!a) return;
  const pAt = a.pausedAt || a.paused || 0;
  if (pAt > 0) {
    a.pausedMs = (a.pausedMs || 0) + Math.max(0, Date.now() - pAt);
  }
  a.pausedAt = 0;
  a.paused = 0;
  a.status = "in_progress";
  save();
  render();
}

const undoButton = () =>
  state.active?.results?.length ? btn("Hoàn tác hiệp", "undoSet()", "") : "";

function undoSet() {
  let a = state.active;
  if (!a || !a.results.length) return;
  a.results.pop();
  a.count = Math.max(0, a.count - 1);
  a.rest = 0;
  save();
  render();
}

function work() {
  if (!state.active) return;
  workoutMinimized = false;
  render();
}

function updateSetDraft(qIdx, field, rawVal) {
  const a = state.active;
  if (!a) return;
  ensureActiveDrafts(a);
  a.drafts[qIdx] ??= {};
  a.drafts[qIdx][field] = rawVal === "" ? "" : +rawVal;
  // Also keep completed result synced if user edits an already-checked row
  const doneRow = a.results.find((r) => r.qIdx === qIdx);
  if (doneRow) {
    doneRow[field] = rawVal === "" ? null : +rawVal;
  }
  save();
  if (field === "kg" || field === "reps") {
    const volEl = $("#awVol");
    if (volEl) volEl.textContent = fmt(volume(a.results)) + " kg";
  }
}

function addSetToActive(eid) {
  const a = state.active;
  if (!a) return;
  // Insert right after the last occurrence of eid in a.queue
  let lastPos = a.queue.lastIndexOf(eid);
  if (lastPos < 0) lastPos = a.queue.length - 1;
  const insertAt = lastPos + 1;
  a.queue.splice(insertAt, 0, eid);
  a.counts[eid] = (a.counts[eid] || 0) + 1;
  // Shift draft & qIdx indices >= insertAt
  const nextDrafts = {};
  for (let [k, v] of Object.entries(a.drafts || {})) {
    const ki = +k;
    nextDrafts[ki >= insertAt ? ki + 1 : ki] = v;
  }
  const prevDraft = a.drafts?.[lastPos] || {};
  nextDrafts[insertAt] = { ...prevDraft };
  a.drafts = nextDrafts;
  for (let r of a.results) {
    if (r.qIdx != null && r.qIdx >= insertAt) r.qIdx += 1;
  }
  a.count = a.results.length;
  save();
  render();
}

function toggleSetRow(qIdx, ev) {
  const a = state.active;
  if (!a) return;
  const now = Date.now();
  if (now - (lastToggleAt[qIdx] || 0) < 350) return;
  lastToggleAt[qIdx] = now;
  const existingIdx = a.results.findIndex((r) => r.qIdx === qIdx);
  if (existingIdx >= 0) {
    // Only allow unchecking the most recently completed set or specific row cleanly
    a.results.splice(existingIdx, 1);
    a.count = a.results.length;
    a.rest = 0;
    save();
    render();
    return;
  }
  complete(qIdx, ev?.currentTarget);
}

function complete(countOrIdx, btnEl = null) {
  let a = state.active;
  if (!a) return;
  ensureActiveDrafts(a);

  // Idempotency guard: if called via sequential complete(count) when rest timer is active or index already logged
  const qIdx =
    countOrIdx != null && countOrIdx < a.queue.length ? countOrIdx : a.count;
  if (a.results.some((r) => r.qIdx === qIdx || r.id === a.id + "-" + qIdx))
    return;
  // Preserve tests/mobile.cjs contract: complete(0); complete(0); ignores duplicate index 0
  if (d.open && $("#reps")) {
    for (let el of d.querySelectorAll("input"))
      if (!el.reportValidity()) return;
  }

  const item = a.queue[qIdx];
  if (item === undefined) return;
  const exObj = resolveEx(item);
  const eid = exObj.id;

  const kgInput = $(`#kg-${qIdx}`) || $("#kg");
  const repsInput = $(`#reps-${qIdx}`) || $("#reps");
  const rirInput = $(`#rir-${qIdx}`) || $("#rir");
  const breaksInput = $("#breaks");

  const draft = a.drafts[qIdx] || {};
  const kgVal =
    kgInput && kgInput.value !== ""
      ? +kgInput.value
      : draft.kg !== "" && draft.kg != null
        ? +draft.kg
        : null;
  const repsVal =
    repsInput && repsInput.value !== ""
      ? +repsInput.value
      : Number(draft.reps) || 10;
  const rirVal =
    rirInput && rirInput.value !== ""
      ? +rirInput.value
      : draft.rir != null
        ? +draft.rir
        : 2;

  if (!(repsVal > 0)) return;

  const restVal =
    (breaksInput ? +breaksInput.value : null) ||
    a.rests?.[eid] ||
    a.rests?.[item] ||
    (exObj.exercise_type === "main" ? 120 : 75);
  a.duration = a.rests[eid] = restVal;
  if (typeof item === "number") a.rests[item] = restVal;

  a.drafts[qIdx] = { kg: kgVal ?? "", reps: repsVal, rir: rirVal };
  a.results.push({
    id: a.id + "-" + qIdx,
    qIdx,
    i: item,
    exerciseId: eid,
    kg: kgVal,
    reps: repsVal,
    rir: rirVal,
    left: exObj.per_side ? { kg: kgVal, reps: repsVal } : undefined,
    right: exObj.per_side ? { kg: kgVal, reps: repsVal } : undefined,
    at: Date.now(),
  });
  a.count = a.results.length;
  a.rest = a.count >= a.queue.length ? 0 : Date.now() + 1000 * restVal;

  if (btnEl) spawnBurst(btnEl);
  save();
  render();
}

function finish(early) {
  let a = state.active;
  if (!a) return;
  if (
    early &&
    !confirm(
      a.count ? "Lưu các hiệp đã tập và kết thúc sớm?" : "Hủy buổi tập này?",
    )
  )
    return;
  a.status = early
    ? a.count
      ? "partially_completed"
      : "skipped"
    : "completed";
  a.min = Math.max(
    1,
    Math.round(computeElapsedMs(a) / 60000),
  );
  state.logs.push(a);

  if (a.count > 0) {
    state.checkins ??= [];
    if (!state.checkins.includes(a.key)) state.checkins.push(a.key);
    const rev = coachSessionReviewV2(a, profile(), state.logs);
    state.advice.push({
      id: "review-" + a.id,
      ruleId: rev.ruleId,
      ruleVersion: rev.ruleVersion,
      inputReferences: rev.inputReferences,
      reason: rev.headline + " " + rev.recommendation,
      review: rev,
      status: "pending",
      createdAt: rev.createdAt,
    });
    showToast(`Hoàn thành buổi tập · ${a.count} hiệp!`);
  }
  state.active = null;
  workoutMinimized = false;
  refresh();
  go(0);
}

function toggleRirDetail(qIdx) {
  openRirRows[qIdx] = !openRirRows[qIdx];
  renderActiveOverlay();
}

function scrollSetInputIntoView(el) {
  if (!el || !activeRoot || activeRoot.hidden) return;
  requestAnimationFrame(() => {
    const restDock = $("#restDock");
    const restH = restDock ? restDock.getBoundingClientRect().height + 20 : 24;
    const rect = el.getBoundingClientRect();
    const viewH = window.visualViewport?.height || window.innerHeight;
    const safeBottom = viewH - restH;
    if (rect.bottom > safeBottom) {
      activeRoot.scrollTop += rect.bottom - safeBottom + 12;
    } else if (rect.top < 64) {
      activeRoot.scrollTop -= 64 - rect.top + 12;
    }
  });
}

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    const el = document.activeElement;
    if (el && el.classList?.contains("set-inp") && !activeRoot.hidden) {
      scrollSetInputIntoView(el);
    }
  });
}

function renderActiveOverlay() {
  const a = state.active;
  if (!a) {
    activeRoot.hidden = true;
    miniBar.hidden = true;
    document.body.classList.remove("workout-fullscreen", "has-mini");
    return;
  }

  ensureActiveDrafts(a);
  const isPaused = !!(a.pausedAt || a.paused);
  const elapsedSec = Math.floor(computeElapsedMs(a) / 1000);
  const restRem = a.rest > Date.now() ? Math.ceil((a.rest - Date.now()) / 1000) : 0;

  if (workoutMinimized) {
    activeRoot.hidden = true;
    document.body.classList.remove("workout-fullscreen");
    document.body.classList.add("has-mini");
    miniBar.hidden = false;
    miniBar.innerHTML = `
      <span class="mini-dot ${isPaused ? "paused" : ""}"></span>
      <div class="mini-info" onclick="resumeWorkout()">
        <b>${esc(a.kind)} · ${a.count}/${a.queue.length} hiệp</b>
        <small id="miniSub">${isPaused ? "Tạm dừng · " + fmtClock(elapsedSec) : restRem > 0 ? "Nghỉ " + fmtClock(restRem) : "Đã tập " + fmtClock(elapsedSec)}</small>
      </div>
      ${btn("Mở", "resumeWorkout()", "red")}
    `;
    return;
  }

  // Full-screen One-Handed Active Workout (Ref 02 · Hevy)
  miniBar.hidden = true;
  document.body.classList.remove("has-mini");
  document.body.classList.add("workout-fullscreen");
  activeRoot.hidden = false;

  // Group queue indices by exercise order of appearance
  const groups = [];
  const mapG = {};
  a.queue.forEach((item, qIdx) => {
    const eid = resolveEx(item).id;
    if (!mapG[eid]) {
      mapG[eid] = { eid, item, rows: [] };
      groups.push(mapG[eid]);
    }
    mapG[eid].rows.push(qIdx);
  });

  const nextUndoneIdx = a.queue.findIndex(
    (_, idx) => !a.results.some((r) => r.qIdx === idx),
  );
  const currentEid =
    a.videoEid !== undefined
      ? a.videoEid
      : nextUndoneIdx >= 0
        ? resolveEx(a.queue[nextUndoneIdx]).id
        : groups[0]?.eid || null;

  const blocksHtml = groups
    .map((g, gIdx) => {
      const exObj = resolveEx(g.eid);
      const isTimed =
        exObj.logging_type === "seconds" || exObj.logging_type === "minutes";
      const needsKg = exObj.logging_type === "kg_reps";
      const unitCol =
        exObj.logging_type === "seconds"
          ? "Thời gian (giây)"
          : exObj.logging_type === "minutes"
            ? "Thời gian (phút)"
            : "Lần";
      const targetReps =
        a.targetReps?.[g.eid] ||
        (exObj.logging_type === "seconds"
          ? 25
          : exObj.logging_type === "minutes"
            ? 5
            : 10);
      const targetUnit =
        exObj.logging_type === "seconds"
          ? "giây"
          : exObj.logging_type === "minutes"
            ? "phút"
            : "lần";
      const last = lastPerfFor(g.eid);
      const prevStr = last
        ? isTimed
          ? `${last.reps}${exObj.logging_type === "minutes" ? "p" : "s"}`
          : `${last.kg != null ? last.kg + " × " : ""}${last.reps}`
        : "—";
      const showInlineVideo = currentEid === g.eid;
      const vidUrl = exObj.media?.video;
      const posterUrl = exObj.media?.poster || "";

      let inlineStageHtml = "";
      if (showInlineVideo) {
        if (vidUrl && !reduce.matches && !forceRig) {
          inlineStageHtml = `<div class="aw-video-stage" onclick="demo('${esc(exObj.id)}')" title="Chạm để mở toàn bộ hướng dẫn & chậm 0.5×">
            <video id="awLiveVideo" src="${esc(vidUrl)}" poster="${esc(posterUrl)}" muted loop playsinline autoplay preload="auto"></video>
            <span class="aw-video-pill">0.5× · Kỹ thuật ↗</span>
          </div>`;
        } else if (posterUrl) {
          inlineStageHtml = `<div class="aw-video-stage" onclick="demo('${esc(exObj.id)}')">
            <img src="${esc(posterUrl)}" alt="${esc(exObj.name_vi)}"/>
            <span class="aw-video-pill">Kỹ thuật ↗</span>
          </div>`;
        } else if (typeof RIG !== "undefined" && RIG.has(exObj.id)) {
          inlineStageHtml = `<div class="aw-video-stage" onclick="demo('${esc(exObj.id)}')">
            ${RIG.render(exObj.id, 1.5, { label: exObj.name_vi })}
            <span class="aw-video-pill">Kỹ thuật ↗</span>
          </div>`;
        }
      }

      const colCount = (needsKg ? 1 : 0) + 4; // Hiệp, Lần trước, [Kg], Lần/Thời gian, Xong (+ RIR on wide)
      const rowsHtml = g.rows
        .map((qIdx, sNum) => {
          const doneRow = a.results.find((r) => r.qIdx === qIdx);
          const isDone = !!doneRow;
          const isNext = !isDone && qIdx === nextUndoneIdx;
          const dr = a.drafts[qIdx] || {};
          const kgVal = isDone ? (doneRow.kg ?? "") : (dr.kg ?? "");
          const repsVal = isDone ? doneRow.reps : (dr.reps ?? targetReps);
          const rirVal = isDone ? (doneRow.rir ?? 2) : (dr.rir ?? 2);
          const rirOpen = !!openRirRows[qIdx];

          return `<tr class="set-row ${isDone ? "is-done" : isNext ? "is-next" : ""}">
            <td>
              <span class="set-num">${sNum + 1}</span>
              <button type="button" class="rir-chip-btn" onclick="toggleRirDetail(${qIdx})" aria-expanded="${rirOpen}" title="Chỉnh RIR hiệp ${sNum + 1}">RIR ${esc(rirVal)}</button>
            </td>
            <td class="set-prev">${esc(prevStr)}</td>
            ${
              needsKg
                ? `<td><input type="number" class="set-inp" id="${isNext ? "kg" : `kg-${qIdx}`}" data-q="${qIdx}" value="${esc(kgVal)}" placeholder="kg" step="any" min="0" onfocus="scrollSetInputIntoView(this)" oninput="updateSetDraft(${qIdx},'kg',this.value)"/></td>`
                : ""
            }
            <td><input type="number" class="set-inp" id="${isNext ? "reps" : `reps-${qIdx}`}" data-q="${qIdx}" value="${esc(repsVal)}" min="1" step="1" onfocus="scrollSetInputIntoView(this)" oninput="updateSetDraft(${qIdx},'reps',this.value)"/></td>
            <td class="col-rir"><input type="number" class="set-inp" style="width:44px!important" id="${isNext ? "rir" : `rir-${qIdx}`}" value="${esc(rirVal)}" min="0" max="10" step="1" onfocus="scrollSetInputIntoView(this)" oninput="updateSetDraft(${qIdx},'rir',this.value)"/></td>
            <td><button type="button" class="set-chk ${isDone ? "checked" : ""}" aria-label="${isDone ? "Đã xong" : "Hoàn thành"} hiệp ${sNum + 1}" onclick="toggleSetRow(${qIdx}, event)">${isDone ? "✓" : "Xong"}</button></td>
          </tr>${
            rirOpen
              ? `<tr class="set-rir-detail"><td colspan="${colCount + 1}">
                  <div class="rir-detail-bar">
                    <span>Chi tiết hiệp ${sNum + 1} · RIR (số lần dự trữ)</span>
                    <input type="number" class="set-inp" style="width:56px!important" value="${esc(rirVal)}" min="0" max="10" step="1" onfocus="scrollSetInputIntoView(this)" oninput="updateSetDraft(${qIdx},'rir',this.value)"/>
                  </div>
                </td></tr>`
              : ""
          }`;
        })
        .join("");

      return `<div class="aw-ex-block">
        <div class="aw-ex-head-v2">
          <div class="aw-eyebrow">${esc(a.kind.toUpperCase())} / BÀI ${gIdx + 1} TRÊN ${groups.length}</div>
          <h2 class="aw-ex-title">${esc(exObj.name_vi)}</h2>
          <div class="aw-ex-target-row">
            <span class="aw-ex-target">${g.rows.length} hiệp × ${targetReps} ${targetUnit}${exObj.per_side ? " · Mỗi bên" : ""}</span>
            <div class="aw-ex-links">
              <button type="button" class="aw-tech-link" onclick="demo('${esc(exObj.id)}')">Kỹ thuật ›</button>
              <button type="button" class="ghost aw-vid-toggle" onclick="toggleAwVideo('${esc(exObj.id)}')">${showInlineVideo ? "Ẩn video" : "▶ Video"}</button>
            </div>
          </div>
        </div>
        ${inlineStageHtml}
        <table class="set-table">
          <thead>
            <tr>
              <th>Hiệp</th>
              <th>Lần trước</th>
              ${needsKg ? "<th>Kg</th>" : ""}
              <th>${unitCol}</th>
              <th class="col-rir">RIR</th>
              <th>Xong</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="aw-table-foot">
          <button type="button" class="aw-add-set-link" onclick="addSetToActive('${esc(exObj.id)}')">+ Thêm hiệp</button>
          ${a.results.length ? `<button type="button" class="aw-undo-link" onclick="undoSet()">Hoàn tác</button>` : ""}
        </div>
      </div>`;
    })
    .join("");

  activeRoot.innerHTML = `
    <div class="aw-shell">
      <div class="aw-topbar">
        <button type="button" class="aw-min-btn" onclick="minimizeWorkout()" aria-label="Thu nhỏ buổi tập">Thu nhỏ</button>
        <div class="aw-top-actions">
          <button type="button" class="aw-pause-btn ${isPaused ? "is-paused" : ""}" onclick="${isPaused ? "resumeFromPause()" : "pauseSession()"}">${isPaused ? "Tiếp tục" : "Tạm dừng"}</button>
          <button type="button" class="aw-finish-btn ${a.count >= a.queue.length ? "red" : ""}" onclick="finish(${a.count < a.queue.length})">Kết thúc</button>
        </div>
      </div>

      <div class="aw-metrics-strip">
        <div class="aw-metric-cell">
          <small>${isPaused ? "Tạm dừng" : "Đã tập"}</small>
          <strong id="awElapsed">${fmtClock(elapsedSec)}</strong>
        </div>
        <div class="aw-metric-cell">
          <small>Đã xong</small>
          <strong>${a.count}/${a.queue.length} hiệp</strong>
        </div>
      </div>

      ${blocksHtml}
    </div>

    ${
      restRem > 0
        ? `<div class="aw-rest-bar" id="restDock">
            <div class="aw-rest-time">
              <small>Đang nghỉ</small>
              <strong id="clock">${fmtClock(restRem)}</strong>
            </div>
            <div class="aw-rest-actions">
              <button type="button" onclick="state.active.rest=Math.max(Date.now(),state.active.rest-15000);save();tick()">−15s</button>
              <button type="button" onclick="state.active.rest+=15000;save();tick()">+15s</button>
              <button type="button" class="aw-rest-skip" onclick="state.active.rest=0;save();render()">Bỏ qua</button>
            </div>
          </div>`
        : ""
    }
  `;
  const awV = $("#awLiveVideo");
  if (awV) {
    awV.onerror = () => {
      const box = awV.parentElement;
      if (box && typeof RIG !== "undefined" && RIG.has(currentEid)) {
        box.innerHTML =
          RIG.render(currentEid, 1.5, {}) +
          `<span class="aw-video-pill">Kỹ thuật ↗</span>`;
      }
    };
    if (play && !reduce.matches && !d.open) awV.play().catch(() => {});
    else awV.pause();
  }
}

function toggleAwVideo(eid) {
  const a = state.active;
  if (!a) return;
  const nextUndoneIdx = a.queue.findIndex(
    (_, idx) => !a.results.some((r) => r.qIdx === idx),
  );
  const cur =
    a.videoEid !== undefined
      ? a.videoEid
      : nextUndoneIdx >= 0
        ? resolveEx(a.queue[nextUndoneIdx]).id
        : null;
  a.videoEid = cur === eid ? null : eid;
  save();
  renderActiveOverlay();
}

function tick() {
  const a = state.active;
  if (!a) return;
  const isPaused = !!(a.pausedAt || a.paused);
  const elapsedSec = Math.floor(computeElapsedMs(a) / 1000);
  const elClock = $("#awElapsed");
  if (elClock) elClock.textContent = fmtClock(elapsedSec);

  if (a.rest > 0) {
    const rem = Math.ceil((a.rest - Date.now()) / 1000);
    if (rem <= 0) {
      a.rest = 0;
      save();
      renderActiveOverlay();
      return;
    }
    const rClock = $("#clock");
    if (rClock) rClock.textContent = fmtClock(rem);
    const mSub = $("#miniSub");
    if (mSub)
      mSub.textContent = isPaused
        ? "Tạm dừng · " + fmtClock(elapsedSec)
        : "Nghỉ " + fmtClock(rem);
  } else {
    const mSub = $("#miniSub");
    if (mSub)
      mSub.textContent = isPaused
        ? "Tạm dừng · " + fmtClock(elapsedSec)
        : "Đã tập " + fmtClock(elapsedSec);
  }
}

/* ==================== Nutrition — MacroFactor Food Timeline ==================== */
const meals = () => state.food.filter((x) => x.key === dateKey());

function water(ml = 250, ev = null) {
  state.drinks.push({
    id: uid(),
    amountMl: ml,
    recordedAt: new Date().toISOString(),
    localDate: dateKey(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  if (ev?.currentTarget) spawnBurst(ev.currentTarget);
  refresh();
}

function removeRow(key, i, skipConfirm = false) {
  if (!skipConfirm && !confirm("Xóa bản ghi này?")) return;
  const removed = state[key].splice(i, 1)[0];
  if (removed) {
    undoStash = { key, index: i, item: removed };
    save();
    if (d.open && key === "drinks") {
      hydration();
    } else {
      render();
    }
    showToast("Đã xóa mục nhật ký", true);
  }
}

function undoRemove() {
  if (!undoStash) return;
  if (undoStash.type === "batch" && undoStash.batchId) {
    removeBatch(state, undoStash.batchId);
    undoStash = null;
    toastRoot.innerHTML = "";
    save();
    render();
    return;
  }
  const { key, index: idx, item } = undoStash;
  state[key].splice(idx, 0, item);
  undoStash = null;
  toastRoot.innerHTML = "";
  save();
  render();
}

function hydration() {
  form(
    "Nhật ký nước uống",
    num("ml", "Lượng nước thêm (ml)", 250, 1, 3000, 1, true) +
      `<div class="chips">${[250, 350, 500].map((v) => btn("+" + v + " ml", `$('#ml').value=${v}`)).join("")}</div>` +
      `<div class="flat-group">` +
      (state.drinks
        .map(
          (r, i) =>
            `<div class="flat-row"><span>${short(r.localDate)} · <b>${r.amountMl} ml</b></span>` +
            btn("Xóa", "removeRow('drinks'," + i + ",true)", "ghost") +
            "</div>",
        )
        .reverse()
        .slice(0, 12)
        .join("") || `<div class="flat-row"><small>Chưa có lượt uống nước hôm nay.</small></div>`) +
      `</div>`,
    () => water(n("ml")),
    "Thêm nước",
  );
}

function quickLogPreset(idx, defaultMeal = null) {
  const q = QUICK_FOODS[idx];
  if (!q) return;
  add(false, -1, false, defaultMeal || q.meal, q);
}

function add(weight = false, i = -1, copy = false, presetMeal = null, presetObj = null) {
  let type = weight ? "weights" : "food",
    r = presetObj
      ? {
          name: presetObj.name,
          meal: presetMeal || presetObj.meal,
          g: presetObj.g,
          base: {
            value: presetObj.value,
            p: presetObj.p,
            c: presetObj.c,
            f: presetObj.f,
          },
        }
      : state[type][i] || {},
    base = r.base || {},
    edit = i >= 0 && !copy && !presetObj;
  form(
    weight ? "Ghi cân nặng" : edit ? "Sửa món ăn" : "Ghi món ăn",
    weight
      ? num("kg", "Cân nặng hiện tại (kg)", r.value, 1, 600, "any", true)
      : '<label>Tên món / thực phẩm<input id="food" required maxlength="55" value="' +
          esc(r.name) +
          '"></label>' +
          '<div class="flex">' +
          sel("meal", "Khung bữa", ["Sáng", "Trưa", "Phụ", "Tối"], presetMeal || r.meal || "Trưa") +
          sel("prep", "Trạng thái", ["Chín", "Sống", "Đóng gói"], r.prep || "Chín") +
          "</div>" +
          num("grams", "Khẩu phần ăn (g)", r.g || 100, 1, 5000, "any", true) +
          `<div class="chips">${[50, 100, 150, 200, 250].map((g) => btn(g + " g", `$('#grams').value=${g};$('form').oninput()`)).join("")}</div>` +
          "<h3>Dinh dưỡng trên 100 g</h3>" +
          num(
            "energy",
            "Năng lượng trên nhãn (kcal / 100 g)",
            base.value ?? (r.base ? "" : r.value),
            0,
            2000,
          ) +
          '<div class="flex">' +
          ["p", "c", "f"]
            .map((k, idx) =>
              num(k, ["Protein", "Carbs", "Fat"][idx] + " (g)", base[k], 0, 100),
            )
            .join("") +
          "</div><small>Bỏ trống kcal nếu muốn tự tính từ 4P + 4C + 9F.</small><p id='calc' style='font-weight:700;margin-top:8px'></p>",
    () => {
      let row = {
        id: edit ? r.id : uid(),
        key: edit ? r.key : dateKey(),
        at: r.at || new Date().toTimeString().slice(0, 5),
      };
      if (weight) row.value = n("kg");
      else {
        let info = readFood();
        if (!info || !val("food").trim())
          return alert("Kiểm tra tên món, năng lượng hoặc macro.");
        Object.assign(row, info, {
          name: val("food").trim(),
          meal: val("meal"),
          prep: val("prep"),
        });
      }
      if (edit) state[type][i] = row;
      else state[type].push(row);
      refresh();
    },
  );
  function readFood() {
    let base = { value: val("energy"), p: n("p"), c: n("c"), f: n("f") },
      g = n("grams");
    if (!g || g > 5000 || base.p + base.c + base.f > 100) return;
    if ([base.p, base.c, base.f].includes(null)) {
      if (base.value === "") return;
      return {
        base,
        g,
        value: (base.value * g) / 100,
        ...Object.fromEntries(
          ["p", "c", "f"].map((k) => [
            k,
            base[k] == null ? null : (base[k] * g) / 100,
          ]),
        ),
      };
    }
    return { base, g, ...portion(base, g) };
  }
  if (!weight) {
    $("form").oninput = () => {
      let f = readFood();
      $("#calc").textContent = f
        ? `${fmt(f.value)} kcal · P ${fmt(f.p)}g · C ${fmt(f.c)}g · F ${fmt(f.f)}g`
        : "";
    };
    $("form").oninput();
  }
}

function addWaist() {
  const last = state.waist.at(-1)?.value || "";
  form(
    "Số đo vòng eo",
    num("cm", "Vòng eo ngang rốn (cm)", last, 35, 220, "any", true),
    () => {
      state.waist.push({ id: uid(), key: dateKey(), value: n("cm") });
      refresh();
    },
  );
}

function calculator() {
  form(
    "Ước tính BMI · REE · TDEE",
    "<small>Áp dụng công thức Mifflin–St Jeor cho người trưởng thành khỏe mạnh. Không tự áp đặt mức cắt giảm năng lượng.</small>" +
      sel("sex", "Giới tính sinh học", ["Bỏ qua", "Nam", "Nữ"]) +
      num("age", "Tuổi", null, 19, 78, 1) +
      num("cm", "Chiều cao (cm)", null, 100, 250) +
      num("kg", "Cân nặng (kg)", state.weights.at(-1)?.value, 30, 350) +
      sel("pal", "Mức vận động hằng ngày", [
        "1.2 · Ít vận động",
        "1.375 · Nhẹ",
        "1.55 · Vừa phải",
        "1.725 · Năng động",
      ]) +
      "<label class='check'><input id='ok' type='checkbox'>Tôi là người trưởng thành khỏe mạnh, không mang thai và không có hạn chế y khoa đặc biệt.</label><p id='out' style='font-weight:700'></p>",
    () => {
      let a = estimate({
        age: n("age"),
        kg: n("kg"),
        cm: n("cm"),
        sex: ["", "m", "f"][$("#sex").selectedIndex],
        pal: parseFloat(val("pal")),
        special: !$("#ok").checked,
      });
      $("#out").textContent = a
        ? `BMI ${a.bmi} · REE ${a.ree} kcal · TDEE ${a.tdee} kcal/ngày`
        : "Chưa đủ điều kiện ước tính. Vui lòng kiểm tra dữ liệu nhập.";
    },
    "Tính thử",
  );
}

function macroBarsHtml(rows, p) {
  return (
    `<div class="macro-strip">` +
    ["protein", "carbs", "fat"]
      .map((k, i) => {
        const keyShort = ["p", "c", "f"][i];
        const label = ["Protein", "Carbs", "Fat"][i];
        const v = total(rows, keyShort) || 0;
        const target = p[k];
        const pct = target ? Math.min(100, (100 * v) / target) : v > 0 ? 45 : 0;
        const hit = target && v >= target * 0.95;
        return `<div class="macro-col">
          <small><span>${label}</span><b>${fmt(total(rows, keyShort))}${target ? "/" + target : ""}g</b></small>
          <div class="bar ${hit ? "ok-bar" : ""}"><i style="width:${pct}%"></i></div>
        </div>`;
      })
      .join("") +
    `</div>`
  );
}

function nutrition() {
  const p = profile();
  const rows = meals();
  const eaten = total(rows, "value") || 0;
  const targetKcal = p.kcal || null;
  const rem = targetKcal != null ? targetKcal - eaten : null;

  const slots = [
    ["07:30", "Sáng", "Bữa sáng"],
    ["12:15", "Trưa", "Bữa trưa"],
    ["15:30", "Phụ", "Bữa phụ"],
    ["18:45", "Tối", "Bữa tối"],
  ];

  const savedIndices = [
    ...new Map(state.food.map((f, i) => [f.name, i])).values(),
  ].reverse();

  const qNorm = foodQuery
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const quickMatches = QUICK_FOODS.map((item, idx) => ({ item, idx })).filter(
    ({ item }) =>
      !qNorm ||
      item.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(qNorm),
  );

  return `
    <div class="row" style="margin-bottom:8px">
      <small>Hôm nay, ${short(today)}</small>
      ${btn(p.kcal ? "Mục tiêu " + p.kcal + " kcal" : "Đặt mục tiêu", "config()", "ghost")}
    </div>

    <div class="nutri-summary">
      <div>
        <small>Đã ghi nhận</small>
        <strong>${fmt(eaten)} <small style="font-weight:500">kcal</small></strong>
      </div>
      <div>
        <small>${rem == null ? "Mục tiêu ngày" : rem >= 0 ? "Còn lại theo mục tiêu" : "Vượt mục tiêu"}</small>
        <strong>${rem == null ? "—" : fmt(Math.abs(rem))} <small style="font-weight:500">${rem == null ? "" : "kcal"}</small></strong>
      </div>
      <div style="grid-column:1 / -1">
        ${macroBarsHtml(rows, p)}
      </div>
    </div>

    <div class="sec-head">
      <h2>Dòng thời gian bữa ăn</h2>
      ${btn("+ Ghi món", "add(false)", "red")}
    </div>

    <div class="flat-group">
      ${slots
        .map(([clock, key, title]) => {
          const slotRows = rows.filter((f) => (f.meal || "Trưa") === key);
          const slotKcal = slotRows.reduce((s, x) => s + (x.value || 0), 0);
          return `<div class="tl-slot">
            <div class="tl-time">${clock}</div>
            <div>
              <div class="tl-head">
                <b>${title}</b>
                <div class="tl-head-right">
                  <small>${slotRows.length ? fmt(slotKcal) + " kcal" : "0 kcal"}</small>
                  <button type="button" class="tl-copy-btn" onclick="openCopyMealSheet('${key}')" aria-label="Chép ${title.toLowerCase()} từ hôm qua">Chép từ hôm qua</button>
                </div>
              </div>
              ${
                slotRows.length
                  ? slotRows
                      .map((f) => {
                        const idx = state.food.indexOf(f);
                        const macroText =
                          f.p == null && f.c == null && f.f == null
                            ? "Chưa có dữ liệu"
                            : `P ${f.p == null ? "Chưa có dữ liệu" : fmt(f.p) + "g"}`;
                        return `<div class="tl-food">
                          <div>
                            <span>${esc(f.name)}</span>
                            <small style="display:block">${f.g || 100} g · ${macroText}</small>
                          </div>
                          <div style="display:flex;align-items:center;gap:8px">
                            <b>${fmt(f.value)}</b>
                            <div class="tl-food-actions">
                              <button type="button" onclick="add(false,${idx})" aria-label="Sửa ${esc(f.name)}">Sửa</button>
                              <button type="button" onclick="removeRow('food',${idx},true)" aria-label="Xóa ${esc(f.name)}">✕</button>
                            </div>
                          </div>
                        </div>`;
                      })
                      .join("")
                  : `<small style="cursor:pointer;color:var(--sub)" onclick="add(false,-1,false,'${key}')">Chưa ghi nhận món ăn · + Thêm</small>`
              }
            </div>
          </div>`;
        })
        .join("")}
    </div>

    <div class="sec-head">
      <h2>Khám phá & thêm nhanh</h2>
    </div>
    <input class="search-box" placeholder="Tìm món ăn, thực phẩm (ức gà, trứng, cơm...)" value="${esc(foodQuery)}" oninput="foodQuery=this.value;renderQuickFoodList()"/>
    <div class="flat-group" id="quickFoodBox">
      ${renderQuickFoodItems(quickMatches, savedIndices)}
    </div>

    <div class="flex" style="margin-top:12px">
      ${btn("Nước uống · " + fmt(waterOn(state.drinks, today)) + " ml", "hydration()")}
      ${btn("Tính BMI · TDEE", "calculator()")}
    </div>
  `;
}

function renderQuickFoodItems(quickMatches, savedIndices) {
  const savedHtml = savedIndices
    .slice(0, 4)
    .map((i) => {
      const f = state.food[i];
      return `<div class="flat-row">
        <div><b>${esc(f.name)}</b><br><small>Đã lưu · ${f.g || 100} g · ${fmt(f.value)} kcal</small></div>
        ${btn("+ Thêm", `add(false,${i},true)`, "on")}
      </div>`;
    })
    .join("");
  const presetHtml = quickMatches
    .map(
      ({ item, idx }) => `<div class="flat-row">
        <div><b>${esc(item.name)}</b><br><small>100g: ${item.value} kcal · P ${item.p}g · C ${item.c}g · F ${item.f}g</small></div>
        ${btn("+" + item.g + "g", `quickLogPreset(${idx})`, "")}
      </div>`,
    )
    .join("");
  return savedHtml + presetHtml || `<div class="flat-row"><small>Không tìm thấy gợi ý khớp từ khóa.</small></div>`;
}

function renderQuickFoodList() {
  const box = $("#quickFoodBox");
  if (!box) return;
  const qNorm = foodQuery
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const quickMatches = QUICK_FOODS.map((item, idx) => ({ item, idx })).filter(
    ({ item }) =>
      !qNorm ||
      item.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(qNorm),
  );
  const savedIndices = [
    ...new Map(state.food.map((f, i) => [f.name, i])).values(),
  ].reverse();
  box.innerHTML = renderQuickFoodItems(quickMatches, savedIndices);
}

/* ==================== Screen 03 · Nutrition Copy Meal Sheet ==================== */
let copyMealDraft = null;
const MEAL_SLOTS = [
  { key: "Sáng", title: "Bữa sáng" },
  { key: "Trưa", title: "Bữa trưa" },
  { key: "Phụ", title: "Bữa phụ" },
  { key: "Tối", title: "Bữa tối" },
];

function mealTitleFor(key) {
  return MEAL_SLOTS.find((m) => m.key === key)?.title || "Bữa trưa";
}

function openCopyMealSheet(targetMeal = "Trưa", sourceDate = dateKey(-1)) {
  copyMealDraft = {
    sourceDate,
    sourceMeal: targetMeal,
    targetDate: today,
    targetMeal,
    selectedIds: new Set(),
    portionOverrides: {},
    editingId: null,
    pickingTarget: false,
    pickingDate: false,
  };
  copyMealDraft.selectedIds = new Set(getCopyMealSourceItems().map((x) => x.id));
  renderCopyMealSheet();
}

function getCopyMealSourceItems() {
  if (!copyMealDraft) return [];
  const byMeal = state.food.filter(
    (f) =>
      f.key === copyMealDraft.sourceDate &&
      (f.meal || "Trưa") === copyMealDraft.sourceMeal,
  );
  if (byMeal.length) return byMeal;
  return state.food.filter((f) => f.key === copyMealDraft.sourceDate);
}

function renderCopyMealSheet() {
  if (!copyMealDraft) return;
  const draft = copyMealDraft;
  const srcItems = getCopyMealSourceItems();
  const targetTitle = mealTitleFor(draft.targetMeal);
  const previewClones = cloneMealItemsForCopy(
    srcItems,
    draft.selectedIds,
    draft.portionOverrides,
    { targetDate: draft.targetDate, targetMeal: draft.targetMeal, batchId: "preview" },
  );
  const summary = sumMealSelection(previewClones);

  const availDates = [
    ...new Set(state.food.map((f) => f.key).filter((k) => k && k !== today)),
  ]
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 7);

  let listHtml = "";
  if (!srcItems.length) {
    listHtml = `
      <div class="copy-empty">
        <p>Ngày ${short(draft.sourceDate)} chưa có món ăn nào được ghi nhận.</p>
        <div class="flex" style="margin-top:12px">
          ${
            availDates.length
              ? `<button type="button" class="btn" onclick="copyMealDraft.pickingDate=!copyMealDraft.pickingDate;renderCopyMealSheet()">Chọn ngày khác</button>`
              : ""
          }
          <button type="button" class="btn red" onclick="closeModal();setTimeout(()=>{const sb=$('.search-box');if(sb){sb.focus();sb.scrollIntoView({behavior:'smooth',block:'center'});}},60)">Tìm món ăn</button>
        </div>
        ${
          draft.pickingDate && availDates.length
            ? `<div class="chips" style="margin-top:10px">${availDates
                .map(
                  (dk) =>
                    `<button type="button" class="btn" onclick="changeCopyMealSourceDate('${esc(dk)}')">${short(dk)}</button>`,
                )
                .join("")}</div>`
            : ""
        }
      </div>
    `;
  } else {
    listHtml = `
      <div class="copy-meal-list">
        ${srcItems
          .map((item) => {
            const isSel = draft.selectedIds.has(item.id);
            const curG =
              draft.portionOverrides[item.id] ?? (Number(item.g) || 100);
            const singleClone = cloneMealItemsForCopy(
              [item],
              [item.id],
              draft.portionOverrides,
              { targetDate: draft.targetDate, targetMeal: draft.targetMeal, batchId: "p" },
            )[0];
            const isEditing = draft.editingId === item.id;
            const macroLine =
              singleClone.p == null && singleClone.c == null && singleClone.f == null
                ? "Chưa có dữ liệu"
                : `P ${singleClone.p == null ? "Chưa có dữ liệu" : fmt(singleClone.p) + "g"} · C ${singleClone.c == null ? "Chưa có dữ liệu" : fmt(singleClone.c) + "g"} · F ${singleClone.f == null ? "Chưa có dữ liệu" : fmt(singleClone.f) + "g"}`;
            return `<div class="copy-item-wrap ${isSel ? "selected" : ""}" data-copy-item-id="${esc(item.id)}">
              <div class="copy-item-row">
                <button type="button" class="copy-check-zone" role="checkbox" aria-checked="${isSel}" onclick="toggleCopyMealItem('${esc(item.id)}')" aria-pressed="${isSel}" aria-label="${isSel ? "Bỏ chọn" : "Chọn"} ${esc(item.name)}">
                  <span class="copy-check-circle ${isSel ? "checked" : ""}">${isSel ? "✓" : ""}</span>
                </button>
                <button type="button" class="copy-content-zone" onclick="editCopyMealPortion('${esc(item.id)}')" aria-label="Sửa khẩu phần ${esc(item.name)}">
                  <span class="copy-item-main">
                    <b>${esc(item.name)}</b>
                    <small class="copy-item-meta">${curG} g · ${macroLine}</small>
                  </span>
                  <strong class="copy-item-kcal">${fmt(singleClone.value)} kcal</strong>
                </button>
              </div>
              ${
                isEditing
                  ? `<div class="copy-portion-editor">
                      <label class="copy-portion-label">Khẩu phần (g)
                        <input type="number" min="1" max="5000" step="any" value="${curG}" onchange="setCopyMealPortion('${esc(item.id)}', this.value)" oninput="setCopyMealPortion('${esc(item.id)}', this.value, true)"/>
                      </label>
                      <div class="chips">${[50, 100, 150, 200, 250]
                        .map(
                          (gVal) =>
                            `<button type="button" class="btn ${curG === gVal ? "on" : ""}" onclick="setCopyMealPortion('${esc(item.id)}', ${gVal})">${gVal}g</button>`,
                        )
                        .join("")}</div>
                    </div>`
                  : ""
              }
            </div>`;
          })
          .join("")}
      </div>
      <p class="copy-helper-hint">Chạm vào món để sửa khẩu phần.</p>
    `;
  }

  const body = `
    <div class="copy-sheet">
      <div class="copy-kicker">TỪ NHẬT KÝ ${short(draft.sourceDate)}</div>
      <div class="copy-target-row">
        <div>
          <small>Chép vào</small>
          <strong>${targetTitle} hôm nay</strong>
        </div>
        <button type="button" class="btn ghost" onclick="copyMealDraft.pickingTarget=!copyMealDraft.pickingTarget;renderCopyMealSheet()">Đổi</button>
      </div>
      ${
        draft.pickingTarget
          ? `<div class="chips" style="margin-bottom:10px">${MEAL_SLOTS.map(
              (m) =>
                `<button type="button" class="btn ${draft.targetMeal === m.key ? "red" : ""}" onclick="changeCopyMealTarget('${m.key}')">${m.title}</button>`,
            ).join("")}</div>`
          : ""
      }
      ${listHtml}
      ${
        srcItems.length
          ? `<div class="copy-summary-bar">
              <span>Đã chọn <b id="copySummaryCount">${summary.count}</b> món</span>
              <strong id="copySummaryKcal">${fmt(summary.kcal)} kcal</strong>
            </div>
            <button type="button" class="btn red copy-commit-btn" ${summary.count === 0 ? "disabled" : ""} onclick="commitCopyMeal()">Thêm vào ${targetTitle.toLowerCase()}</button>`
          : ""
      }
    </div>
  `;

  const existingSheet = d.open && d.querySelector(".copy-sheet");
  if (existingSheet) {
    const scrollTop = d.scrollTop;
    const hEl = d.querySelector("header h2, .modal-title, h3");
    if (hEl) hEl.textContent = `Chép ${targetTitle.toLowerCase()}`;
    existingSheet.outerHTML = body.trim();
    d.scrollTop = scrollTop;
  } else {
    show(`Chép ${targetTitle.toLowerCase()}`, body);
  }
}

function toggleCopyMealItem(itemId) {
  if (!copyMealDraft) return;
  if (copyMealDraft.selectedIds.has(itemId)) {
    copyMealDraft.selectedIds.delete(itemId);
  } else {
    copyMealDraft.selectedIds.add(itemId);
  }
  renderCopyMealSheet();
}

function editCopyMealPortion(itemId) {
  if (!copyMealDraft) return;
  copyMealDraft.editingId = copyMealDraft.editingId === itemId ? null : itemId;
  renderCopyMealSheet();
}

function setCopyMealPortion(itemId, val, silent = false) {
  if (!copyMealDraft) return;
  const numVal = Number(val);
  if (!Number.isFinite(numVal) || numVal <= 0 || numVal > 5000) return;
  copyMealDraft.portionOverrides[itemId] = numVal;
  if (!silent) {
    renderCopyMealSheet();
    return;
  }
  const srcItems = getCopyMealSourceItems();
  const item = srcItems.find((x) => x.id === itemId);
  if (item) {
    const singleClone = cloneMealItemsForCopy(
      [item],
      [item.id],
      copyMealDraft.portionOverrides,
      { targetDate: copyMealDraft.targetDate, targetMeal: copyMealDraft.targetMeal, batchId: "p" },
    )[0];
    const macroLine =
      singleClone.p == null && singleClone.c == null && singleClone.f == null
        ? "Chưa có dữ liệu"
        : `P ${singleClone.p == null ? "Chưa có dữ liệu" : fmt(singleClone.p) + "g"} · C ${singleClone.c == null ? "Chưa có dữ liệu" : fmt(singleClone.c) + "g"} · F ${singleClone.f == null ? "Chưa có dữ liệu" : fmt(singleClone.f) + "g"}`;
    const wrap = d.querySelector(`.copy-item-wrap[data-copy-item-id="${CSS.escape(itemId)}"]`);
    if (wrap) {
      const metaEl = wrap.querySelector(".copy-item-meta");
      const kcalEl = wrap.querySelector(".copy-item-kcal");
      if (metaEl) metaEl.textContent = `${numVal} g · ${macroLine}`;
      if (kcalEl) kcalEl.textContent = `${fmt(singleClone.value)} kcal`;
    }
  }
  const previewClones = cloneMealItemsForCopy(
    srcItems,
    copyMealDraft.selectedIds,
    copyMealDraft.portionOverrides,
    { targetDate: copyMealDraft.targetDate, targetMeal: copyMealDraft.targetMeal, batchId: "preview" },
  );
  const summary = sumMealSelection(previewClones);
  const cntEl = $("#copySummaryCount");
  const kcalSumEl = $("#copySummaryKcal");
  if (cntEl) cntEl.textContent = String(summary.count);
  if (kcalSumEl) kcalSumEl.textContent = `${fmt(summary.kcal)} kcal`;
}

function changeCopyMealTarget(mealKey) {
  if (!copyMealDraft) return;
  copyMealDraft.targetMeal = mealKey;
  copyMealDraft.pickingTarget = false;
  renderCopyMealSheet();
}

function changeCopyMealSourceDate(dateStr) {
  if (!copyMealDraft) return;
  copyMealDraft.sourceDate = dateStr;
  copyMealDraft.pickingDate = false;
  copyMealDraft.editingId = null;
  copyMealDraft.portionOverrides = {};
  const items = getCopyMealSourceItems();
  copyMealDraft.selectedIds = new Set(items.map((x) => x.id));
  renderCopyMealSheet();
}

function commitCopyMeal() {
  if (!copyMealDraft) return;
  const srcItems = getCopyMealSourceItems();
  const batchId = "batch_" + uid();
  const cloned = cloneMealItemsForCopy(
    srcItems,
    copyMealDraft.selectedIds,
    copyMealDraft.portionOverrides,
    {
      targetDate: copyMealDraft.targetDate,
      targetMeal: copyMealDraft.targetMeal,
      batchId,
    },
  );
  if (!cloned.length) return;
  const sum = sumMealSelection(cloned);
  state.food.push(...cloned);
  undoStash = { type: "batch", batchId };
  copyMealDraft = null;
  save();
  closeModal();
  render();
  showToast(`Đã thêm ${sum.count} món (+${fmt(sum.kcal)} kcal)`, true);
}

/* ==================== Progress — Editorial Metric Sections (UI Lab 05) ==================== */
let progressChartData = [];

function scrubProgressChart(evt) {
  const svg = evt.currentTarget;
  const tip = $("#progressTooltip");
  const dot = $("#progressHoverDot");
  if (!svg || !progressChartData.length) return;
  const rect = svg.getBoundingClientRect();
  const relX = ((evt.clientX - rect.left) / Math.max(1, rect.width)) * 300;
  let nearest = progressChartData[0];
  let bestDist = Infinity;
  for (const pt of progressChartData) {
    const dist = Math.abs(pt.x - relX);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = pt;
    }
  }
  if (tip) {
    tip.textContent = `${short(nearest.key)} · ${fmt(nearest.value)} kg`;
    tip.classList.add("visible");
  }
  if (dot) {
    dot.setAttribute("cx", nearest.x.toFixed(1));
    dot.setAttribute("cy", nearest.y.toFixed(1));
    dot.setAttribute("opacity", "1");
  }
}

function clearProgressScrub() {
  const tip = $("#progressTooltip");
  const dot = $("#progressHoverDot");
  if (tip) tip.classList.remove("visible");
  if (dot) dot.setAttribute("opacity", "0");
}

function progress() {
  const st = computeStreakV2(state, today);
  const isValidWeight = (r) =>
    r &&
    typeof r.key === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.key) &&
    Number.isFinite(Date.parse(r.key)) &&
    Number.isFinite(Number(r.value)) &&
    Number(r.value) > 0;
  const w = state.weights.filter(isValidWeight);
  const latestWeight = w.length
    ? [...w].sort((a, b) => a.key.localeCompare(b.key)).at(-1)
    : null;
  const rows = w
    .filter((r) => r.key >= dateKey(1 - range) && r.key <= dateKey())
    .sort((a, b) => a.key.localeCompare(b.key));
  const periodAvg = rows.length
    ? rows.reduce((s, r) => s + Number(r.value), 0) / rows.length
    : null;
  const v = rows.map((r) => Number(r.value));
  const lo = v.length ? Math.min(...v) - 0.8 : 0;
  const hi = v.length ? Math.max(...v) + 0.8 : 100;
  const spanDays = Math.max(1, range - 1);
  const pts = rows.map((r) => {
    const x =
      rows.length === 1
        ? 150
        : 16 +
          268 *
            (1 +
              (Date.parse(r.key) - Date.parse(dateKey())) /
                86400000 /
                spanDays);
    const y =
      rows.length === 1
        ? 55
        : 16 + (78 * (hi - Number(r.value))) / Math.max(0.1, hi - lo);
    return { x, y, key: r.key, value: Number(r.value), row: r };
  });
  progressChartData = pts;

  const periodLogs = state.logs.filter(
    (x) => x.key >= dateKey(1 - range) && x.status !== "skipped",
  );
  const totalVol = volume(periodLogs.flatMap((l) => l.results || []));
  const periodWaist = state.waist
    .filter((x) => x && x.key >= dateKey(1 - range) && Number(x.value) > 0)
    .sort((a, b) => a.key.localeCompare(b.key));
  const latestWaist = periodWaist.at(-1) || state.waist.at(-1) || null;
  const lastLog = [...state.logs].reverse().find((l) => (l.results || []).length);
  const rev = lastLog ? coachSessionReviewV2(lastLog, profile(), state.logs) : null;

  const segIdx = range === 7 ? 0 : range === 30 ? 1 : 2;
  const pathD =
    pts.length >= 2
      ? pts
          .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
          .join(" ")
      : "";

  return `
    <div class="seg seg-sliding" data-seg-idx="${segIdx}">
      <span class="seg-thumb" style="transform:translateX(${segIdx * 100}%)"></span>
      ${[7, 30, 90]
        .map(
          (dNum) =>
            `<button type="button" class="${range === dNum ? "active" : ""}" onclick="range=${dNum};render()">${dNum} ngày</button>`,
        )
        .join("")}
    </div>

    <section class="prog-weight-sec">
      <div class="row">
        <small>CÂN NẶNG (${range} NGÀY)</small>
        <span id="progressTooltip" class="prog-tooltip" aria-live="polite"></span>
      </div>
      <div class="row" style="align-items:baseline;margin:6px 0 10px">
        <div>
          <strong class="prog-big-val">${latestWeight ? fmt(latestWeight.value) + " kg" : "—"}</strong>
          <small class="prog-latest-lbl">${latestWeight ? `Gần nhất · ${short(latestWeight.key)}` : "Chưa có dữ liệu"}</small>
        </div>
        ${periodAvg != null ? `<small>TB ${range} ngày: ${fmt(periodAvg)} kg</small>` : ""}
      </div>
      ${
        pts.length === 0
          ? `<div class="prog-empty">
              <p>Chưa có số đo cân nặng trong ${range} ngày qua. Ghi lần đầu để theo dõi xu hướng.</p>
              ${btn("Ghi số đo", "add(true)", "red")}
            </div>`
          : `<svg class="prog-chart-svg" viewBox="0 0 300 112" width="100%" onpointerdown="scrubProgressChart(event)" onpointermove="if(event.buttons)scrubProgressChart(event)" onpointerup="clearProgressScrub()" onpointerleave="clearProgressScrub()">
              <line x1="16" y1="22" x2="284" y2="22" stroke="var(--line)" stroke-width="1"/>
              <line x1="16" y1="58" x2="284" y2="58" stroke="var(--line)" stroke-width="1"/>
              <line x1="16" y1="96" x2="284" y2="96" stroke="var(--line)" stroke-width="1"/>
              ${
                pts.length >= 2
                  ? `<path class="trend-path" d="${pathD}" stroke="#de2036" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
                  : ""
              }
              ${pts
                .map(
                  (pt) =>
                    `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${pts.length === 1 ? "6" : "4"}" fill="#de2036" onclick="add(true,${state.weights.indexOf(pt.row)})"/>`,
                )
                .join("")}
              <circle id="progressHoverDot" cx="0" cy="0" r="6" fill="#181a21" stroke="#fff" stroke-width="2" opacity="0" pointer-events="none"/>
            </svg>
            <div class="row prog-axis">
              <small>${short(dateKey(1 - range))}</small>
              <small>${pts.length === 1 ? `${short(pts[0].key)} · ${fmt(pts[0].value)} kg` : `${fmt(lo)} – ${fmt(hi)} kg`}</small>
              <small>${short(today)}</small>
            </div>`
      }
      ${
        w.length
          ? `<details style="margin-top:10px;padding:10px 12px"><summary>Lịch sử cân nặng (${w.length})</summary>${state.weights
              .map((r, idx) => ({ r, idx }))
              .filter(({ r }) => isValidWeight(r))
              .map(
                ({ r, idx }) =>
                  `<div class="flat-row"><span>${short(r.key)} · <b>${fmt(r.value)} kg</b></span><div>${btn("Sửa", `add(true,${idx})`, "ghost")}${btn("Xóa", `removeRow('weights',${idx},true)`, "ghost")}</div></div>`,
              )
              .reverse()
              .slice(0, 10)
              .join("")}</details>`
          : ""
      }
    </section>

    <div class="flat-group prog-summary-list">
      <div class="flat-row">
        <span>Buổi tập (${range} ngày)</span>
        <strong>${periodLogs.length}</strong>
      </div>
      <div class="flat-row">
        <span>Tổng tải (${range} ngày)</span>
        <strong>${fmt(totalVol)} kg</strong>
      </div>
      <div class="flat-row" onclick="addWaist()" style="cursor:pointer">
        <span>Vòng eo</span>
        <strong>${latestWaist ? fmt(latestWaist.value) + " cm" : "—"}</strong>
      </div>
      <div class="flat-row">
        <span>Chuỗi duy trì</span>
        <strong>${st.streak} ngày</strong>
      </div>
    </div>

    <div style="margin:14px 0">
      ${btn("Ghi số đo", "add(true)", "red")}
    </div>

    <section>
      <div class="row">
        <small>ĐIỂM DANH HÔM NAY</small>
        <span class="subpill ${st.checkedToday ? "ok" : ""}">${st.checkedToday ? "✓ Đã điểm danh" : "Chưa điểm danh"}</span>
      </div>
      <div class="row" style="margin-top:6px">
        <small>Kỷ lục: ${st.best} ngày · Tổng: ${st.totalDays} ngày hoạt động</small>
        ${btn(st.checkedToday ? "Đã check-in" : "Check-in", "checkInToday(event)", st.checkedToday ? "done" : "")}
      </div>
      ${
        rev
          ? `<div style="border-top:1px solid var(--line);padding-top:8px;margin-top:10px">${rev.muscleLines
              .map(
                (ml) =>
                  `<div class="coach-line"><span>${esc(ml.name)} (7 ngày)</span><b>${ml.done}/${ml.target} hiệp</b></div>`,
              )
              .join("")}</div>`
          : ""
      }
    </section>

    <div class="sec-head"><h2>Lịch sử buổi tập</h2></div>
    ${
      state.logs.length
        ? state.logs
            .map(
              (l, i) =>
                `<details><summary>${short(l.key)} · ${esc(l.kind || "Buổi tập")} · ${l.count} hiệp · ${
                  l.status === "skipped"
                    ? "Bỏ qua"
                    : l.status === "partially_completed"
                      ? "Một phần"
                      : l.extra
                        ? "Bổ sung"
                        : "Hoàn thành"
                }</summary><div style="margin-top:8px">${(l.results || [])
                  .map((r) => {
                    const exObj = resolveEx(r.exerciseId || r.i);
                    return `<div class="coach-line"><span>${esc(exObj.name_vi)}</span><b>${r.kg != null ? r.kg + " kg × " : ""}${r.reps} ${exObj.logging_type === "seconds" ? "giây" : exObj.logging_type === "minutes" ? "phút" : "lần"}${r.rir != null ? " · RIR " + r.rir : ""}</b></div>`;
                  })
                  .join("")}</div>${btn("Xóa buổi này", "removeRow('logs'," + i + ")", "ghost")}</details>`,
            )
            .reverse()
            .join("")
        : `<p class="muted">Chưa có buổi tập nào được lưu.</p>`
    }
  `;
}

/* ==================== Home — Native Daily Agenda (No Landing Hero) ==================== */
function calendar() {
  const checkinSet = new Set(state.checkins || []);
  return (
    '<div class="week">' +
    dow
      .map((s, i) => {
        let k = dateKey(i - weekday(selected), new Date(selected + "T12:00"));
        const isDone = !!daily(k) || checkinSet.has(k);
        const isPlanned = profile().days.includes(i);
        const cls = [
          selected === k ? "selected" : "",
          isDone ? "is-done" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return btn(
          `<span>${s}</span><b>${Number(k.slice(-2))}</b>${
            isDone
              ? '<span class="chk-mark">✓</span>'
              : isPlanned
                ? "<i></i>"
                : '<span style="height:5px"></span>'
          }`,
          `selected='${k}';render()`,
          cls,
        );
      })
      .join("") +
    "</div>"
  );
}

function streakStripHtml() {
  const st = computeStreakV2(state, today);
  const flameSvg = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.5 2C13 6.2 10 8.4 10 11.5c0 1.7 1.2 3 2.8 3 1.9 0 3.2-1.6 3.2-3.8 0-.8-.2-1.6-.5-2.3 2.7 1.5 4.5 4.4 4.5 7.7 0 4.6-3.6 7.9-8 7.9s-8-3.3-8-7.8C4 11.4 7.7 6.3 12.5 2z"/></svg>`;
  return `
    <div class="streak-strip">
      <div class="streak-left">
        <div class="flame-badge ${st.checkedToday ? "lit" : ""}" id="flameBadge">${flameSvg}</div>
        <div class="streak-info">
          <b>${st.streak} ngày liên tiếp</b>
          <small>${st.checkedToday ? "Đã ghi nhận hôm nay · Kỷ lục " + st.best + " ngày" : "Chạm điểm danh để giữ nhịp tập luyện"}</small>
          <div class="streak-dots" aria-label="7 ngày gần nhất">
            ${st.last7.map((dItem) => `<span class="${dItem.active ? (dItem.isToday ? "today-hit" : "hit") : ""}"></span>`).join("")}
          </div>
        </div>
      </div>
      <button type="button" id="checkinBtn" class="checkin-btn ${st.checkedToday ? "checked" : ""}" onclick="checkInToday(event)">
        ${st.checkedToday ? "✓ Đã check-in" : "Điểm danh"}
      </button>
    </div>
  `;
}

function compactWorkoutCard(showStartCta = true) {
  const p = profile();
  const np = normalizeProfileV2(p);
  const a = state.active;
  const k = a?.key || selected;
  const r = a || planned(p, k);
  const done = !a && daily(k);
  const now = k === today;
  const envLabel = LIB_DATA.ENVIRONMENTS[np.environment]?.label || "Gym";
  const focusLabel = LIB_DATA.FOCUS_PRESETS[np.focus]?.label || "Cân đối";

  const kicker = done
    ? "✓ ĐÃ HOÀN THÀNH"
    : a
      ? `ĐANG TẬP · ${a.count}/${a.queue.length} HIỆP`
      : r.isRestDay
        ? "NGÀY NGHỈ PHỤC HỒI"
        : `${ (r.slot || "PLAN").toUpperCase() } · ${focusLabel.toUpperCase()}`;

  const metaLine = done
    ? `${done.count} hiệp hoàn thành · ${done.min || p.min} phút`
    : r.ids.length
      ? `${Math.ceil((r.seconds || p.min * 60) / 60)} phút · ${r.ids.length} bài tập · ${envLabel} · ${p.time || "18:00"}`
      : r.reason || "Nghỉ ngơi hoặc đi bộ nhẹ 15–20 phút";

  let ctaHtml = "";
  if (showStartCta) {
    if (a) {
      ctaHtml = btn("Tiếp tục buổi tập", "resumeWorkout()", "wide red");
    } else if (!now) {
      ctaHtml = `<div class="flex" style="margin-top:10px">${btn("Xem chi tiết bài", "go(1)")}${btn("Về hôm nay", "selected=today;render()", "red")}</div>`;
    } else if (done) {
      ctaHtml = `<div class="flex" style="margin-top:10px">${btn("Xem thống kê", "go(3)", "done")}${btn("Tập bổ sung", "start(true)")}</div>`;
    } else if (r.ids.length) {
      ctaHtml = btn("Bắt đầu tập luyện", "start()", "wide red");
    } else if (r.isRestDay) {
      ctaHtml = btn("Tập buổi nhẹ bổ sung", "start(true)", "wide");
    } else {
      ctaHtml = btn("Thiết lập lịch tập", "bodyFocusWizard(0)", "wide red");
    }
  }

  return `
    <div class="workout-compact">
      <div class="wc-top">
        <div style="min-width:0;flex:1">
          <div class="wc-kicker ${done ? "done-kicker" : ""}">${esc(kicker)}</div>
          <h2>${esc(done ? done.kind : r.kind)}</h2>
          <div class="wc-meta">${esc(metaLine)}</div>
        </div>
        ${(done ? done.ids : r.ids)?.length ? muscleArtForSession(done ? done.ids : r.ids) : ""}
      </div>
      ${
        r.flags?.missing_pull
          ? `<div class="alert-box" style="margin-bottom:0">${esc(r.reasons.at(-1))}</div>`
          : ""
      }
      ${
        r.deferredSets?.length
          ? `<div class="info-box" style="margin-bottom:0"><b>Quỹ ${p.min}′:</b> Đã giữ nhóm cơ ưu tiên, dời ${r.deferredSets.reduce((s, x) => s + x.droppedSets, 0)} hiệp phụ.</div>`
          : ""
      }
      ${ctaHtml}
    </div>
  `;
}

function home() {
  const p = profile();
  const rows = meals();
  const eaten = total(rows, "value") || 0;
  const drunkMl = waterOn(state.drinks, today);
  const waterTargetMl = p.water || 2500;
  const lastWeight = state.weights.at(-1);

  return `
    <small>${new Date().toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })}</small>
    <h1>Hôm nay</h1>

    ${calendar()}
    ${streakStripHtml()}

    <div class="sec-head">
      <h2>Buổi tập hôm nay</h2>
      <div class="flex" style="gap:6px">
        <button type="button" class="ghost" onclick="bodyFocusWizard(0)">Chỉnh lịch</button>
        <button type="button" class="ghost" onclick="initWizFromProfile();if(profile().focus!=='custom'){wiz.focus='custom';wiz.customMuscles=[];}bodyFocusWizard(3)">Nhóm cơ</button>
      </div>
    </div>
    ${compactWorkoutCard(true)}

    <div class="sec-head">
      <h2>Dinh dưỡng</h2>
      <button type="button" class="ghost" onclick="add(false)">+ Thêm món</button>
    </div>
    <section style="margin-top:6px">
      <div class="row" style="align-items:baseline">
        <div>
          <strong style="font-size:26px;letter-spacing:-0.7px">${fmt(eaten)}</strong>
          <small>${p.kcal ? "/ " + p.kcal.toLocaleString("vi-VN") : ""} kcal</small>
        </div>
        <button type="button" class="ghost" onclick="go(2)">Nhật ký bữa ăn →</button>
      </div>
      ${macroBarsHtml(rows, p)}
    </section>

    <div class="flat-group">
      <div class="flat-row">
        <div>
          <small>Nước uống</small><br>
          <b>${fmt(drunkMl / 1000)} / ${fmt(waterTargetMl / 1000)} L</b>
        </div>
        <button type="button" class="on" onclick="water(250, event)">+ 250 ml</button>
      </div>
      <div class="flat-row">
        <div>
          <small>Cân nặng</small><br>
          <b>${lastWeight ? fmt(lastWeight.value) + " kg" : "Chưa ghi"}</b>
          <small>${lastWeight ? " · " + short(lastWeight.key) : ""}</small>
        </div>
        <button type="button" onclick="add(true)">Ghi cân</button>
      </div>
    </div>
  `;
}

/* ==================== Workout Tab — Fitbod Inspired ==================== */
function training() {
  const p = profile();
  const np = normalizeProfileV2(p);
  const r = state.active || planned(p, selected);
  const envLabel = LIB_DATA.ENVIRONMENTS[np.environment]?.label || "Gym & Máy";
  const full60 =
    !r.isRestDay && p.min < 60
      ? planSessionV2({ ...p, min: 60 }, selected, state.logs, { minutes: 60 })
      : null;

  const topHead = `
    <div class="row" style="margin-bottom:4px">
      <h1 style="margin:0">Tập luyện</h1>
      <button type="button" class="on" style="min-height:36px;padding:6px 12px;border-radius:999px;font-size:13px" onclick="bodyFocusWizard(0)">Lịch & Hình thể</button>
    </div>
    <div class="seg">
      <button type="button" class="${workoutSubTab === "plan" ? "active" : ""}" onclick="workoutSubTab='plan';render()">Kế hoạch</button>
      <button type="button" class="${workoutSubTab === "library" ? "active" : ""}" onclick="workoutSubTab='library';render()">Thư viện (${DB.length})</button>
    </div>
  `;

  if (workoutSubTab === "library") {
    const muscleFilters = [
      ["all", "Tất cả"],
      ["side_delts", "Vai giữa"],
      ["rear_delts", "Vai sau"],
      ["lats", "Xô"],
      ["upper_chest", "Ngực trên"],
      ["chest", "Ngực"],
      ["mid_back", "Lưng giữa"],
      ["biceps", "Tay trước"],
      ["triceps", "Tay sau"],
      ["quads", "Đùi trước"],
      ["hamstrings", "Đùi sau"],
      ["glutes", "Mông"],
      ["core", "Bụng"],
    ];
    const filteredLib = DB.filter((e) => {
      if (
        filterMuscle !== "all" &&
        !e.primary_muscles.includes(filterMuscle) &&
        !e.secondary_muscles.includes(filterMuscle)
      )
        return false;
      if (filterEnv === "calisthenics") {
        const caliEq = new Set(["wall", "pullup_bar", "dip_bars", "low_bar"]);
        if (!e.equipment_all.every((eq) => caliEq.has(eq))) return false;
      } else if (filterEnv === "home") {
        const homeEq = new Set([
          "wall",
          "chair",
          "db",
          "bench",
          "band",
          "anchor",
          "high_anchor",
          "pullup_bar",
        ]);
        if (!e.equipment_all.every((eq) => homeEq.has(eq))) return false;
      } else if (filterEnv === "gym") {
        if (
          e.equipment_all.length === 0 &&
          e.id !== "squat" &&
          e.id !== "plank"
        )
          return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery
          .trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        const hay = (
          e.name_vi +
          " " +
          e.name_en +
          " " +
          e.primary_muscles.map(muscleLabel).join(" ")
        )
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return (
      topHead +
      `<input class="search-box" id="libSearch" placeholder="Tìm động tác (vai, squat, kéo xô...)" value="${esc(searchQuery)}" oninput="searchQuery=this.value;renderLibList()"/>` +
      `<div class="env-bar">${[
        ["all", "Mọi thiết bị"],
        ["gym", "Gym & Máy"],
        ["home", "Home Workout"],
        ["calisthenics", "Calisthenics"],
      ]
        .map(
          ([k, lbl]) =>
            `<button type="button" class="${filterEnv === k ? "on" : ""}" onclick="filterEnv='${k}';render()">${lbl}</button>`,
        )
        .join("")}</div>` +
      `<div class="chips">${muscleFilters
        .map(([k, lbl]) =>
          btn(
            lbl,
            `filterMuscle='${k}';render()`,
            filterMuscle === k ? "on" : "",
          ),
        )
        .join("")}</div>` +
      `<div id="libList">${list(filteredLib.map((e) => e.id), false)}</div>`
    );
  }

  // Fitbod Plan Sub-tab (Positions 03 -> 07)
  const primMus = [];
  const secMus = [];
  for (let id of r.ids) {
    const exO = resolveEx(id);
    if (exO) {
      primMus.push(...exO.primary_muscles);
      secMus.push(...exO.secondary_muscles);
    }
  }

  return (
    topHead +
    calendar() +
    /* 04 Chips: Duration · Environment · Body Split */
    `<div class="chips">
      ${(() => {
        const exc = getPlanException(state, selected, p.id || "initial");
        const effMin = exc?.mins ?? p.min ?? 45;
        return `<button type="button" class="pill on" id="durChip" onclick="openDurationSheet('${selected}')">${effMin} phút${exc ? " · Riêng " + short(selected) : ""} ▾</button>` +
          [20, 30, 45, 60]
            .filter((t) => t !== effMin)
            .map(
              (t) =>
                `<button type="button" class="pill" onclick="openDurationSheet('${selected}', ${t})">${t} phút</button>`,
            )
            .join("");
      })()}
      ${Object.entries(LIB_DATA.ENVIRONMENTS)
        .map(
          ([k, e]) =>
            `<button type="button" class="pill ${np.environment === k ? "on" : ""}" onclick="setEnvQuick('${k}')">${esc(e.label)}</button>`,
        )
        .join("")}
      <button type="button" class="pill" onclick="config()">Thiết bị (${np.equipment.length})</button>
    </div>` +
    /* 05 Collapsible Front/Rear Muscle Map */
    `<section style="padding:12px 14px">
      <div class="row">
        <div>
          <b>${esc(r.kind)}</b>
          <small style="display:block">${r.ids.length} bài · ${r.queue.length} hiệp${r.seconds ? " · ~" + Math.ceil(r.seconds / 60) + " phút" : ""}</small>
        </div>
        <button type="button" class="ghost" onclick="anatomyCollapsed=!anatomyCollapsed;render()">${anatomyCollapsed ? "Hiện sơ đồ cơ" : "Thu gọn"}</button>
      </div>
      ${
        !anatomyCollapsed && r.ids.length
          ? `<div class="body-dual" id="atlas" style="margin-top:8px">
              ${bodyMapSvg(primMus, secMus, false, false)}
              ${bodyMapSvg(primMus, secMus, true, false)}
            </div>
            <div class="badges" style="margin-bottom:0">
              ${[...new Set(primMus)].map((mKey) => `<span class="subpill prio">${esc(muscleLabel(mKey))}</span>`).join("")}
            </div>`
          : ""
      }
      ${
        r.flags?.missing_pull
          ? `<div class="alert-box" style="margin-bottom:0">${esc(r.reasons.at(-1))}</div>`
          : ""
      }
    </section>` +
    /* 06 Ordered Exercise List */
    `<div class="sec-head">
      <h2>Thứ tự thực hiện</h2>
      <small>Chạm bài để xem & đổi</small>
    </div>` +
    list(r.ids, true) +
    (full60 && r.deferredSets?.length
      ? `<details><summary>Đã rút gọn từ 60′ xuống ${p.min}′</summary>
          <table class="tbl"><tr><th>Bài tập</th><th>60′</th><th>${p.min}′</th></tr>
          ${full60.work
            .map((fw) => {
              const cur = r.work.find((w) => w.id === fw.id);
              return `<tr><td>${esc(DB_MAP[fw.id]?.name_vi || fw.id)}</td><td>${fw.sets} hiệp</td><td>${cur ? cur.sets + " hiệp" : "—"}</td></tr>`;
            })
            .join("")}
          </table></details>`
      : "") +
    /* 07 Sticky Start Workout CTA */
    (r.ids.length
      ? `<div class="sticky-cta">
          ${btn(state.active ? "Tiếp tục buổi tập đang dở" : "Bắt đầu tập luyện", state.active ? "resumeWorkout()" : "start()", "wide red")}
        </div>`
      : "")
  );
}

function renderLibList() {
  const el = $("#libList");
  if (!el) return;
  const q = searchQuery
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const rows = DB.filter((e) => {
    if (
      filterMuscle !== "all" &&
      !e.primary_muscles.includes(filterMuscle) &&
      !e.secondary_muscles.includes(filterMuscle)
    )
      return false;
    if (q) {
      const hay = (
        e.name_vi +
        " " +
        e.name_en +
        " " +
        e.primary_muscles.map(muscleLabel).join(" ")
      )
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  el.innerHTML = list(rows.map((e) => e.id), false);
}

/* ==================== Coach — Gentler Streak Contextual Insight Feed ==================== */
function advice() {
  let p = profile(),
    foods = meals(),
    tired = state.flags[today],
    [ruleId, reason, label, action] = coach(p, foods, tired, state.active);
  let refs = [today, p.id, ...foods.map((f) => f.id), !!tired, !!state.active],
    id = JSON.stringify(refs);
  let r = state.advice.find((x) => x.id === id);
  if (!r) {
    r = {
      id,
      ruleId,
      ruleVersion: "2.0",
      inputReferences: refs,
      reason,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    state.advice.push(r);
    save();
  }
  let i = state.advice.indexOf(r);
  return `
    <div class="insight-card">
      <div class="insight-kicker ${tired ? "k-warn" : ""}">GỢI Ý HÔM NAY · ${esc(ruleId)}</div>
      ${
        r.status === "dismissed"
          ? btn("Xem lại gợi ý hôm nay", `respond(${i},'pending')`, "ghost")
          : `<p style="margin:4px 0 10px">${esc(reason)}</p>
             <div class="flex">
               ${btn(label + " →", `respond(${i},'accepted');${action}`, "on")}
               ${btn("Để sau", `respond(${i},'dismissed')`, "")}
             </div>`
      }
    </div>
  `;
}

function respond(i, status) {
  state.advice[i].status = status;
  save();
  render();
}

function declineCoachShorten() {
  state.flags ??= {};
  state.flags[today + ":coachDeclined"] = true;
  save();
  render();
  showToast("Đã giữ nguyên lịch tập hôm nay");
}

function coachPage() {
  const p = profile();
  const np = normalizeProfileV2(p);
  const st = computeStreakV2(state, today);
  const wk = planWeekV2(p, state.logs);
  const lastLog = [...state.logs].reverse().find((l) => (l.results || []).length);
  const rev = lastLog ? coachSessionReviewV2(lastLog, p, state.logs) : null;
  const rows = meals();
  const protNow = total(rows, "p") || 0;
  const protTarget = p.protein || 130;
  const protGap = Math.max(0, Math.round(protTarget - protNow));

  const basePlanId = p.id || "initial";
  const todayEx = getPlanException(state, today, basePlanId);
  const currentTodayMin = todayEx ? Number(todayEx.mins) : Number(p.min || 45);
  const baseToday = planSessionForDateV2(p, today, state.logs, {
    overrideMins: currentTodayMin,
  });
  const canSuggestShorten =
    !state.active &&
    !daily(today) &&
    !baseToday.isRestDay &&
    !baseToday.blocked &&
    currentTodayMin > 30 &&
    !state.flags?.[today + ":coachDeclined"];
  const draft30 = canSuggestShorten
    ? planSessionForDateV2(p, today, state.logs, { overrideMins: 30 })
    : null;
  const diff30 = draft30 ? diffSessionPlansV2(baseToday, draft30) : null;

  const shortenCard = canSuggestShorten && diff30
    ? `<section class="coach-offer">
        <div class="coach-offer-head">
          <span class="coach-kicker-red">HÔM NAY</span>
          <span class="coach-scope-badge">Chỉ hôm nay</span>
        </div>
        <h2 class="coach-offer-title">Bạn có 30 phút?</h2>
        <p class="coach-offer-sub">Giữ bài chính, bớt ${diff30.dropped.length || 1} bài phụ.</p>
        <div class="coach-diff-list">
          <div class="coach-diff-row">
            <span>Thời lượng</span>
            <strong>${currentTodayMin} phút → 30 phút</strong>
          </div>
          <div class="coach-diff-row">
            <span>Số bài tập</span>
            <strong>${diff30.baseCount} bài → ${diff30.draftCount} bài</strong>
          </div>
        </div>
        <div class="coach-offer-actions">
          <button type="button" class="btn red" onclick="openDurationSheet('${today}', 30)">Xem thay đổi</button>
          <button type="button" class="coach-decline-link" onclick="declineCoachShorten()">Để sau</button>
        </div>
      </section>`
    : "";

  return `
    <div class="coach-hero-banner coach-hero" data-coach-hero aria-hidden="true">
      <svg viewBox="0 0 600 180" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#181a21"/>
            <stop offset="65%" stop-color="#2b2f3a"/>
            <stop offset="100%" stop-color="#111318"/>
          </linearGradient>
        </defs>
        <rect width="600" height="180" fill="url(#cg)"/>
        <line x1="0" y1="142" x2="600" y2="142" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>
        <circle cx="480" cy="72" r="54" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1.5"/>
        <circle cx="480" cy="72" r="32" fill="none" stroke="#de2036" stroke-opacity="0.55" stroke-width="2"/>
        <text x="24" y="112" fill="#ffffff" fill-opacity="0.9" font-size="13" font-weight="700" letter-spacing="2.4">BETTERME COACH</text>
        <text x="24" y="132" fill="#ffffff" fill-opacity="0.6" font-size="11">Điều chỉnh linh hoạt theo nhịp phục hồi thực tế</text>
      </svg>
    </div>

    ${shortenCard}

    <div class="insight-card">
      <div class="insight-kicker ${st.checkedToday ? "k-ok" : ""}">NHỊP ĐỘ HẰNG NGÀY</div>
      <h3 style="margin-top:2px">${
        st.streak >= 3
          ? `Bạn đang giữ chuỗi ${st.streak} ngày rất đều đặn.`
          : st.checkedToday
            ? "Đã ghi nhận hoạt động hôm nay. Tiếp tục duy trì nhé!"
            : "Mỗi bước nhỏ đều có giá trị — bắt đầu ngày mới nhẹ nhàng."
      }</h3>
      <p><small>Trạng thái cơ thể hôm nay thế nào? Nếu thiếu ngủ hoặc mỏi vai sau buổi đẩy, Coach sẽ tự giảm hiệp phụ hoặc dời nhóm vai giữa.</small></p>
      <div class="chips">
        ${btn(
          state.flags[today] ? "✓ Đang bật chế độ Mệt (Hoàn tác)" : "Hôm nay tôi hơi mệt",
          "state.flags[today]=!state.flags[today];save();render()",
          state.flags[today] ? "on" : "",
        )}
        ${btn(
          np.shoulderFatigued ? "✓ Đã dời vai giữa T7 → T4" : "Vai còn mỏi sau buổi Push",
          "toggleShoulderFatigue()",
          np.shoulderFatigued ? "on" : "",
        )}
      </div>
    </div>

    ${
      rev
        ? `<div class="insight-card">
            <div class="insight-kicker k-ok">ĐÁNH GIÁ BUỔI TẬP GẦN NHẤT</div>
            <h3 style="margin-top:2px">${esc(rev.headline)}</h3>
            ${rev.muscleLines
              .map(
                (ml) =>
                  `<div class="coach-line"><span>${esc(ml.name)} tuần này</span><b>${ml.done}/${ml.target} hiệp</b></div>`,
              )
              .join("")}
            ${
              rev.deltas.length
                ? `<p style="margin:8px 0 4px"><small>${rev.deltas.map((dItem) => esc(dItem.text)).join(" ")}</small></p>`
                : ""
            }
            <div class="info-box">${esc(rev.recommendation)}</div>
            ${btn("Xem lịch tập tiếp theo →", "go(1)", "on")}
          </div>`
        : ""
    }

    ${advice()}

    <div class="insight-card">
      <div class="insight-kicker">DINH DƯỠNG THEO MỤC TIÊU · ${esc(p.goal.toUpperCase())}</div>
      <h3 style="margin-top:2px">${
        protGap > 0
          ? `Còn khoảng ${protGap} g protein cho mục tiêu tham khảo (${protTarget} g).`
          : "Lượng đạm hôm nay đã đạt ngưỡng mục tiêu."
      }</h3>
      <p><small>Ưu tiên thực phẩm giàu đạm gọn nhẹ như ức gà, trứng, sữa chua Hy Lạp hoặc đậu phụ chia đều các bữa.</small></p>
      ${btn("Mở dòng thời gian bữa ăn →", "go(2)", "")}
    </div>

    <div class="insight-card">
      <div class="insight-kicker">GIẢI THÍCH GIÁO ÁN HIỆN TẠI</div>
      <h3 style="margin-top:2px">${esc(LIB_DATA.FOCUS_PRESETS[np.focus]?.label || "Cân đối")} · ${np.days.length} buổi/tuần · ${p.min} phút</h3>
      <p><small>Môi trường: <b>${esc(LIB_DATA.ENVIRONMENTS[np.environment]?.label || "Gym")}</b>. Tăng tải kép chỉ đề xuất khi đạt trần reps 2 buổi liên tiếp với RIR ≥ 2.</small></p>
      <details style="margin:8px 0;padding:10px 12px">
        <summary>Khối lượng hiệp trực tiếp / tuần</summary>
        ${Object.entries(wk.weeklySetsByMuscle)
          .sort((a, b) => b[1] - a[1])
          .map(([mKey, sets]) => {
            const tgt = LIB_DATA.WEEKLY_VOLUME_TARGETS?.[mKey];
            return `<div class="coach-line"><span>${esc(muscleLabel(mKey))}</span><b>${sets} hiệp${tgt ? ` (mục tiêu ${tgt.range[0]}–${tgt.range[1]})` : ""}</b></div>`;
          })
          .join("")}
      </details>
      <details style="margin:8px 0;padding:10px 12px">
        <summary>Chu kỳ 8 tuần & RIR tham khảo</summary>
        <table class="tbl"><tr><th>Tuần</th><th>Giai đoạn</th><th>RIR</th></tr>
          ${LIB_DATA.MESOCYCLE_8W.map((wRow) => `<tr><td>T${wRow.week}</td><td>${esc(wRow.phase)}</td><td>${wRow.rir}</td></tr>`).join("")}
        </table>
      </details>
      <div class="flex">
        ${btn("Đổi hình thể Body Focus", "bodyFocusWizard(0)", "red")}
        ${btn("Tùy chỉnh chi tiết", "config()")}
      </div>
    </div>
  `;
}

function toggleShoulderFatigue() {
  const p = profile();
  state.plans.push({
    ...p,
    id: uid(),
    key: dateKey(),
    shoulderFatigued: !p.shoulderFatigued,
  });
  save();
  render();
}

/* ==================== Root Render & Lifecycle ==================== */
function render() {
  today = dateKey();
  if (!$("nav").children.length)
    $("nav").innerHTML = tabs
      .map((s, i) =>
        btn(
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
            icons[i] +
            '"/></svg>' +
            s,
          "go(" + i + ")",
        ),
      )
      .join("");
  $("nav").style.setProperty("--tab", page);
  Array.from($("nav").children).forEach((b, i) => {
    b.className = i === page ? "on" : "";
    b.setAttribute("aria-current", page === i ? "page" : "false");
  });

  // Tab 0 (Home) and Tab 1 (Workout) render their own top header rows
  m.innerHTML =
    (page >= 2 ? "<h1>" + tabs[page] + "</h1>" : "") +
    [home, training, nutrition, progress, coachPage][page]();

  renderActiveOverlay();

  let cal = $(".week");
  if (cal) {
    let x;
    cal.onpointerdown = (e) => (x = e.clientX);
    cal.onpointerup = (e) => {
      if (Math.abs(e.clientX - x) > 45) {
        selected = dateKey(
          7 * Math.sign(x - e.clientX),
          new Date(selected + "T12:00"),
        );
        render();
      }
    };
  }
}

reduce.onchange = () => {
  play = !reduce.matches;
  const pauseBtn = $("#pause");
  if (pauseBtn) {
    pauseBtn.innerHTML = playPauseSvg(play);
    pauseBtn.setAttribute("aria-label", play ? "Tạm dừng" : "Phát mẫu");
  }
  const v = $("#exVideo");
  if (v && reduce.matches) v.pause();
  const awV = $("#awLiveVideo");
  if (awV && reduce.matches) awV.pause();
};
d.onpointercancel = () => (d.style.transform = "");

function sync() {
  if (dateKey() !== today) {
    selected = dateKey();
    render();
  }
  tick();
}
document.addEventListener("visibilitychange", sync);
setInterval(sync, 500);
if (window.__bmInitialSubTab === "library") {
  page = 1;
  workoutSubTab = "library";
  delete window.__bmInitialSubTab;
}
render();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js").then((reg) => reg.update?.()).catch(() => {});

function planned(p, k, opts = {}) {
  const pid = p.id || "initial";
  const exc = getPlanException(state, k, pid);
  const overrideMins = opts.overrideMins ?? exc?.mins;
  let r = planSessionForDateV2(p, k, state.logs, {
    ...opts,
    ...(overrideMins != null ? { overrideMins } : {}),
  });
  let change = state.change?.[k];
  const effMin = overrideMins ?? p.min ?? 45;
  if (change && change.plan === pid && !r.isRestDay && !r.blocked) {
    for (let [from, to] of change.pairs) {
      if (!r.ids.includes(from)) continue;
      if (!replaceCandidatesV2(from, r, p).some((e) => e.id === to)) continue;
      r.ids = r.ids.map((i) => (i === from ? to : i));
      r.queue = r.queue.map((i) => (i === from ? to : i));
      r.work = r.work.map((w) => (w.id === from ? { ...w, id: to } : w));
      r.counts[to] = r.counts[from];
      r.rests[to] = r.rests[from];
      r.repRanges[to] = r.repRanges[from];
      r.targetReps[to] = r.targetReps[from];
      delete r.counts[from];
      r.seconds = calcSessionSeconds(
        r.work,
        DB_MAP,
        effMin,
        LIB_DATA.RULES.draft_defaults,
      );
    }
  }
  const added = getAddedExercisesForDate(k);
  if (added.length && !r.isRestDay && !r.blocked) {
    let mutated = false;
    for (const eid of added) {
      if (!DB_MAP.has(eid) || r.ids.includes(eid)) continue;
      const exObj = DB_MAP.get(eid);
      const isTimed = exObj?.logging_type === "seconds";
      r.ids = [...r.ids, eid];
      r.queue = [...r.queue, ...Array(3).fill(eid)];
      r.work = [...r.work, { id: eid, sets: 3, rest: 90 }];
      r.counts = { ...r.counts, [eid]: 3 };
      r.rests = { ...r.rests, [eid]: 90 };
      r.repRanges = { ...r.repRanges, [eid]: isTimed ? [20, 30] : [8, 12] };
      r.targetReps = { ...r.targetReps, [eid]: isTimed ? "20–30 giây" : "8–12" };
      mutated = true;
    }
    if (mutated) {
      r.seconds = calcSessionSeconds(
        r.work,
        DB_MAP,
        effMin,
        LIB_DATA.RULES.draft_defaults,
      );
    }
  }
  return r;
}

function swap(eid) {
  openSwapSheet(eid);
}
