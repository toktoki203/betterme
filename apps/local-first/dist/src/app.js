const $ = (s) => document.querySelector(s),
  d = $("dialog"),
  m = $("main"),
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
    active: null,
  },
  page = 0,
  index = 0,
  play = !reduce.matches,
  speed = 1,
  mirrorSide = false,
  animTime = 0,
  forceRig = false,
  trainingView = "plan",
  filterMuscle = "all",
  filterEnv = "all",
  searchQuery = "",
  atlasBack = false;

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

const dow = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const uid = () => crypto.randomUUID?.() || Date.now() + "-" + Math.random();
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (x) =>
  x == null ? "—" : Number(x.toFixed(1)).toLocaleString("vi-VN");
const short = (k) => k.slice(5).split("-").reverse().join("/");

const repo = window.BM_REPO;
const blankLocal = () => ({version:2,min:30,time:"18:00",water:0,food:[],weights:[],logs:[],active:null,plans:[],drinks:[],advice:[],flags:{},waist:[],checkins:[]});
state = {...blankLocal(), ...repo.current.state};
for (let e of catalog.slice(6)) {
  names.push(e.muscle);
  ex.push(e.name);
}
let today = dateKey(),
  selected = today,
  range = 7;

const profile = () => state.plans.at(-1) || state.initial || null;
const daily = (k) =>
  state.logs.find(
    (x) => x.key === k && x.dailyPlanId && !x.extra && x.status === "completed",
  );

let saveBusy = false, blockedWrite = false, pendingBackup = null;
async function save({quiet=false}={}) {
  if (blockedWrite || saveBusy) return false;
  saveBusy = true;
  try {
    const result=await repo.write(state);
    if(result.ok)return true;
    blockedWrite=true; pendingBackup=JSON.parse(JSON.stringify(state));
    if(!quiet)showStorageConflict();
    return false;
  } catch {
    blockedWrite=true; pendingBackup=JSON.parse(JSON.stringify(state));
    if(!quiet)showStorageConflict("Chưa lưu được thay đổi trên máy.");
    return false;
  } finally {saveBusy=false;}
}
function showStorageConflict(message="Dữ liệu đã thay đổi ở tab khác. Không có thay đổi nào bị ghi đè.") {
  show("Chưa lưu thay đổi",`<p role="alert">${esc(message)}</p><p>Có thể xuất bản đang dở trước khi tải lại dữ liệu đã lưu.</p>`+
    btn("Xuất bản đang dở","downloadBackup(true)","wide")+btn("Tải lại dữ liệu","reloadStored()","wide red"));
}
async function reloadStored(){
  try {
    await repo.reload();
    state={...blankLocal(), ...repo.current.state}; blockedWrite=false; pendingBackup=null; importDraft=null;
    d.close(); go(0);
  } catch { showStorageConflict("Không đọc được dữ liệu đã lưu. Có thể xuất bản đang dở."); }
}
const btn = (label, action, cls = "") =>
  `<button type=button class="${cls}" onclick="${action}">${label}</button>`;
const num = (
  id,
  label,
  v = "",
  min = 0,
  max = 10000,
  step = "any",
  req = false,
) =>
  `<label>${label}<input type=number id="${id}" value="${esc(v || v === 0 ? v : "")}" min="${min}" max="${max}" step="${step}" ${req ? "required" : ""}></label>`;
const sel = (id, label, items, v) =>
  `<label>${label}<select id="${id}">${items.map((x) => `<option value="${esc(x)}" ${v == x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const checks = (id, labels, values, keys = null) =>
  labels
    .map((name, i) => {
      const val = keys ? keys[i] : i;
      return `<label class=check><input type=checkbox name="${id}" value="${esc(val)}" ${values.includes(val) ? "checked" : ""}>${esc(name)}</label>`;
    })
    .join("");
const checked = (id) =>
  Array.from(d.querySelectorAll("[name=" + id + "]:checked"), (e) =>
    isNaN(e.value) || e.value === "" ? e.value : +e.value,
  );
const checkedStr = (id) =>
  Array.from(d.querySelectorAll("[name=" + id + "]:checked"), (e) => e.value);
const val = (id) => $("#" + id).value;
const n = (id) => ($("#" + id)?.value === "" || !$("#" + id) ? null : +$("#" + id).value);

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
async function refresh() {
  if (!await save()) return;
  d.close();
  render();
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
                `<path ${tapMode ? `data-m="${r.m}"` : ""} fill="${muscleFill(r.m, primary, secondary)}" d="${r.d}"><title>${r.label}</title></path>`,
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
  for (let id of ids) {
    const exObj = typeof id === "string" ? DB_MAP[id] : DB_MAP[LIB_DATA?.LEGACY_MAP?.[id]];
    if (exObj) {
      prim.push(...exObj.primary_muscles);
      sec.push(...exObj.secondary_muscles);
    } else if (typeof id === "number") {
      const mMap = ["chest", "side_delts", "biceps", "core", "quads", "calves", "lats", "hamstrings", "mid_back", "quads", "core", "glutes"];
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

/* ==================== Exercise Thumbnail & 4:5 Player ==================== */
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
  // A category icon does not present an unreviewed body pose as instruction.
  return '<div class="thumb movement-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 10v4m4-7v10m10-10v10m4-7v4M7 12h10"/></svg></div>';
}

function phaseNameAt(t) {
  if (t < 0.35) return "0s · Chuẩn bị";
  if (t < 1.45) return "Thực hiện";
  if (t <= 2.15) return "1.5–2s · Giữ đỉnh";
  return "Trả về kiểm soát";
}

function ring(n) {
  return (
    '<svg class=ring viewBox="0 0 80 80"><g fill="none" stroke-width="8"><circle cx="40" cy="40" r="34" stroke="#eeeef2"/><circle cx="40" cy="40" r="34" stroke="#de2036" pathLength="100" stroke-linecap="round" stroke-dasharray="' +
    Math.min(100, n * 100) +
    ' 100"/></g></svg>'
  );
}

function show(title, html) {
  pauseDialogVideo();
  d.style.transform = "";
  d.setAttribute("aria-label", title);
  d.innerHTML =
    "<div class=sticky><div class=handle></div><div class=row><h2>" +
    title +
    '</h2><button type=button aria-label="Đóng" onclick="closeModal()">✕</button></div></div>' +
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
  h.onpointercancel = () => { d.style.transform = ""; };
  h.onpointerup = (e) => {
    d.style.transform = "";
    if (e.clientY - y > 75) closeModal();
  };
}

function pauseDialogVideo() {
  d.querySelector(".motion-guide video")?.pause();
}
function closeModal() {
  pauseDialogVideo();
  d.close();
}
d.addEventListener("close", pauseDialogVideo);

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

const MOTION_GUIDES = Object.freeze(globalThis.BM_REPO_MOTION || {});
const ORIGINAL_SQUAT = ["media/guides/motion/squat-mau-goc.mp4", "media/guides/motion/squat-mau-goc.webp", 720, 1280, 20];
function motionAsset(ex) {
  return Object.hasOwn(MOTION_GUIDES, ex?.id) ? MOTION_GUIDES[ex.id] : null;
}
function motionVariants(ex) {
  const a = motionAsset(ex);
  if (!a) return [];
  const variants = a.left && a.right
    ? [["left", "Bên trái", a.left], ["right", "Bên phải", a.right]]
    : [["main", ex.id === "squat" ? "Video trong repo" : "Video động tác", a.main]];
  if (ex.id === "squat") variants.push(["original", "Mẫu gốc 20 giây", ORIGINAL_SQUAT]);
  return variants;
}
function motionGuide(ex) {
  const choices = motionVariants(ex);
  if (!choices.length) return "";
  const [, , [, poster, w, h, duration]] = choices[0];
  const select = choices.length > 1 ? `<label class="motion-variant">Phiên bản video
    <select data-motion-variant>${choices.map(([key,label]) => `<option value="${esc(key)}">${esc(label)}</option>`).join("")}</select>
  </label>` : "";
  return `<details class="motion-guide" data-motion-id="${esc(ex.id)}">
    <summary>Video động tác <small data-motion-duration>· ${Math.round(duration)} giây</small></summary>
    ${select}
    <video controls playsinline preload="none" width="${w}" height="${h}"
      data-motion-poster="./${esc(poster)}" aria-label="Video minh họa ${esc(ex.name_vi)}"></video>
    <div class="motion-options">
      <button type="button" data-speed="1" aria-pressed="true">Tốc độ 1×</button>
      <button type="button" data-speed="0.5" aria-pressed="false">Xem chậm 0,5×</button>
    </div>
    <p class="motion-error" role="status" hidden>Không phát được video. Anh/chị có thể đọc mục Cách tập bên dưới.</p>
    <small>Minh họa thử nghiệm, chưa được duyệt chuyên môn.</small>
  </details>`;
}
function mountMotionGuide() {
  const guide = d.querySelector(".motion-guide");
  if (!guide) return;
  const choices = motionVariants({ id: guide.dataset.motionId });
  const video = guide.querySelector("video");
  const selector = guide.querySelector("[data-motion-variant]");
  const speedButtons = [...guide.querySelectorAll("[data-speed]")];
  const failure = guide.querySelector(".motion-error");
  let currentKey = null;
  let speed = 1;
  const showFailure = () => {
    if (!guide.open) return;
    failure.hidden = false;
    d.querySelector(".exercise-cues")?.setAttribute("open", "");
  };
  const loadVariant = () => {
    if (!guide.open) return video.pause();
    const choice = choices.find(c => c[0] === (selector?.value ?? choices[0]?.[0]));
    if (!choice || choice[0] === currentKey) return;
    const [key, label, [url, poster, w, h, duration]] = choice;
    currentKey = key;
    video.pause();
    failure.hidden = true;
    video.width = w; video.height = h;
    video.poster = "./" + poster;
    guide.querySelector("[data-motion-duration]").textContent = "· " + Math.round(duration) + " giây";
    const exercise = resolveEx(guide.dataset.motionId);
    video.setAttribute("aria-label", "Video minh họa " + exercise.name_vi + " · " + label);
    video.defaultPlaybackRate = speed;
    video.src = "./" + url;
    video.load();
  };
  guide.addEventListener("toggle", loadVariant);
  selector?.addEventListener("change", loadVariant);
  for (const button of speedButtons) button.addEventListener("click", () => {
    speed = Number(button.dataset.speed);
    video.defaultPlaybackRate = speed;
    video.playbackRate = speed;
  });
  video.addEventListener("loadedmetadata", () => { video.playbackRate = speed; });
  video.addEventListener("ratechange", () => {
    speed = video.playbackRate;
    for (const button of speedButtons)
      button.setAttribute("aria-pressed", String(Number(button.dataset.speed) === speed));
  });
  video.addEventListener("error", showFailure);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseDialogVideo();
});
function videoSpotlight() {
  const picks = ["squat","pushup","curl"].map(resolveEx).filter(motionAsset);
  return `<section class="video-spotlight" aria-labelledby="video-heading">
    <div class="row"><h2 id="video-heading">Video động tác</h2><small>${Object.keys(MOTION_GUIDES).length} bài có video</small></div>
    <div class="video-shortcuts">${picks.map(ex => `<button type="button" onclick="demo('${esc(ex.id)}')" aria-label="Xem video ${esc(ex.name_vi)}">${renderThumb(ex)}<b>${esc(ex.name_vi)}</b></button>`).join("")}</div>
    <a href="#exercise-library">Xem thư viện bài tập</a>
  </section>`;
}
/* ==================== Exercise Detail & Animation Player ==================== */
function demo(idOrIdx, live = false) {
  index = idOrIdx;
  const exObj = resolveEx(idOrIdx);
  const eid = exObj.id;
  const a = state.active;
  const p = profile();
  const sess = !live ? planned(p, selected) : a;
  const inSession = sess?.ids?.includes(eid) || sess?.ids?.includes(idOrIdx);
  const setsCount = sess?.counts?.[eid] ?? sess?.counts?.[idOrIdx] ?? 3;
  const targetReps =
    sess?.repRanges?.[eid]?.join("–") ||
    (exObj.logging_type === "seconds" ? "20–30 giây" : exObj.logging_type === "minutes" ? "5–10 phút" : "8–12 lần");
  const restS = sess?.rests?.[eid] ?? sess?.rests?.[idOrIdx] ?? 90;

  const last = lastPerfFor(eid);
  const dp = doubleProgressionV2(eid, state.logs, {
    targetReps: sess?.repRanges?.[eid] || [8, 12],
    fatigued: !!state.flags[today],
    pain: !!state.flags[today + ":pain"],
  });

  const primTags = exObj.primary_muscles
    .map((m) => `<span class="subpill prio">Chính: ${esc(muscleLabel(m))}</span>`)
    .join("");
  const secTags = exObj.secondary_muscles
    .map((m) => `<span class="subpill sec">Phụ: ${esc(muscleLabel(m))}</span>`)
    .join("");
  const eqText = exObj.equipment_all.length
    ? exObj.equipment_all.map(equipLabel).join(" + ")
    : "Không cần dụng cụ";

  const showSwapBtn =
    !live &&
    inSession &&
    !state.active &&
    !daily(selected) &&
    replaceCandidatesV2(eid, sess, p).length > 0;

  const body = `
    <div class="row">
      <small>${esc(exObj.name_en)} · ${esc(eqText)}</small>
      <small>${live ? "Hiệp " + (a.queue.slice(0, a.count + 1).filter((x) => x === idOrIdx || x === eid).length) + " / " + a.sets : setsCount + " hiệp · " + targetReps + " · Nghỉ " + restS + "s"}</small>
    </div>
    ${live ? logger(idOrIdx) : ""}
    ${motionGuide(exObj)}
    <details class="exercise-cues" ${live ? "" : "open"}>
    <summary>${live ? "Cách tập & nhóm cơ" : "Cách tập"}</summary>
    <div class="badges">${primTags}${secTags}</div>
    <div class="body-dual">
      ${bodyMapSvg(exObj.primary_muscles, exObj.secondary_muscles, false)}
      ${bodyMapSvg(exObj.primary_muscles, exObj.secondary_muscles, true)}
    </div>
    <div class="info-box">
      <b>Kỹ thuật 3 bước</b>
      <ol class="steps-ol">${exObj.phase_vi.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <small><b>Nhịp thở:</b> ${esc(exObj.breathing_vi)}</small>
    </div>
    <div class="alert-box">
      <b>Lỗi cần tránh:</b> ${esc(exObj.mistakes_vi)}
    </div>
    </details>
    <details class="exercise-cues">
      <summary>Lịch sử & tăng tạ</summary>
    <div class="info-box">
      <div class="row">
        <b>Hiệu suất & Tăng tạ kép</b>
        <span class="subpill ${dp.state === "consider_increase" ? "ok" : dp.state === "stop" ? "prio" : ""}">${esc(dp.label)}</span>
      </div>
      <small>${last ? `Gần nhất: ${last.kg != null ? last.kg + " kg × " : ""}${last.reps} ${exObj.logging_type === "seconds" ? "giây" : exObj.logging_type === "minutes" ? "phút" : "lần"}${last.rir != null ? " · RIR " + last.rir : ""}` : "Chưa có lịch sử bài này."} — ${esc(dp.reason)}</small>
    </div>
    </details>
    ${!live ? `
      <div class="flex exercise-actions">
        ${showSwapBtn ? btn("Đổi bài tương đương", `openSwapSheet('${esc(eid)}')`, "") : ""}
        ${btn(a ? "Về buổi tập đang dở" : inSession ? "Bắt đầu tập buổi này" : "Tập bài này ngay", (a || inSession) ? "start()" : `startSingle('${esc(eid)}')`, "red")}
      </div>
    ` : ""}
  `;

  show(exObj.name_vi, body);
  mountMotionGuide();
}

function list(ids) {
  return ids
    .map((id) => {
      const e = resolveEx(id);
      const musTxt = e.primary_muscles.map(muscleLabel).join(", ") || names[e.legacyIdx] || "";
      const eqTxt = e.equipment_all.length ? e.equipment_all.map(equipLabel).join(" · ") : "Không tạ";
      const sess = state.active || planned(profile(), selected);
      const setsInfo = sess?.counts?.[e.id]
        ? ` · ${sess.counts[e.id]}×${sess.repRanges?.[e.id]?.join("–") || sess.targetReps?.[e.id] || 10}`
        : "";
      return `<button type="button" class="item" onclick="demo('${esc(e.id)}')">${renderThumb(e)}<span><b>${esc(e.name_vi)}</b>${setsInfo}<small>${esc(musTxt)} · ${esc(eqTxt)}</small>${motionAsset(e) ? '<small class="motion-chip">Có video</small>' : ""}</span>›</button>`;
    })
    .join("");
}

function openSwapSheet(eid) {
  const p = profile();
  const sess = planned(p, selected);
  const cands = replaceCandidatesV2(eid, sess, p);
  const orig = resolveEx(eid);
  show(
    "Đổi bài · " + orig.name_vi,
    (cands.length
      ? `<p><small>Chỉ hiển thị bài cùng nhóm cơ/mẫu chuyển động, đủ thiết bị và vừa quỹ ${p.min} phút:</small></p>` +
        cands
          .map(
            (c) =>
              `<button type="button" class="item" onclick="applySwap('${esc(eid)}','${esc(c.id)}')">${renderThumb(c)}<span><b>${esc(c.name_vi)}</b><small>${esc(c.primary_muscles.map(muscleLabel).join(", "))} · ${esc(c.equipment_all.map(equipLabel).join(" + ") || "Không tạ")}</small></span>Chọn</button>`,
          )
          .join("")
      : `<div class="alert-box">Chưa có bài thay thế phù hợp với bộ lọc thiết bị và quỹ thời gian ${p.min} phút hiện tại.</div>`) +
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

/* ==================== Navigation & Tabs ==================== */
function go(i) {
  page = i;
  render();
  scrollTo(0, 0);
  m.getAnimations().forEach((a) => a.cancel());
  if (!reduce.matches)
    m.animate(
      [
        { opacity: 0.5, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      225,
    );
}

/* ==================== Body Focus Wizard & Config ==================== */
let wiz = null;

function initWizFromProfile() {
  const p = normalizeProfileV2(profile());
  wiz = {
    step: 1,
    goal: profile().goal || "Tăng cơ",
    focus: p.focus || "v_taper",
    customMuscles: [...(p.customMuscles || ["side_delts", "rear_delts", "lats"])],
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
        btn("Tiếp tục", "start()", "wide red"),
    );
  if (!wiz || step === 0) initWizFromProfile();
  if (step >= 1) wiz.step = step;

  const goals = ["Tăng cơ", "Giảm mỡ", "Tái cấu trúc hình thể", "Tăng sức mạnh", "Duy trì vóc dáng", "Cải thiện thể lực"];
  const focuses = Object.entries(LIB_DATA.FOCUS_PRESETS);
  const envs = Object.entries(LIB_DATA.ENVIRONMENTS);

  let html = `<div class="badges">${[1, 2, 3, 4, 5].map((s) => `<span class="subpill ${wiz.step === s ? "prio" : ""}">Bước ${s}/5</span>`).join("")}</div>`;

  if (wiz.step === 1) {
    html += `<h3>Bước 1 — Mục tiêu chính</h3><div class="card-grid">` +
      goals.map((g) => `<button type="button" class="choice-card ${wiz.goal === g ? "on" : ""}" onclick="wiz.goal='${g}';bodyFocusWizard(1)"><b>${g}</b><small>${esc(LIB_DATA.RULES.goals[LIB_DATA.GOAL_MAP_V1_TO_V2[g]] || "")}</small></button>`).join("") +
      `</div>` + btn("Tiếp theo →", "bodyFocusWizard(2)", "wide red");
  } else if (wiz.step === 2) {
    html += `<h3>Bước 2 — Hình thể mong muốn</h3><div class="card-grid">` +
      focuses.map(([k, f]) => `<button type="button" class="choice-card ${wiz.focus === k ? "on" : ""}" onclick="wiz.focus='${k}';if('${k}'!=='custom')wiz.customMuscles=[...LIB_DATA.FOCUS_PRESETS['${k}'].muscles];bodyFocusWizard(2)"><b>${esc(f.label)}</b><small>${esc(f.desc)}</small></button>`).join("") +
      `</div><div class="flex">${btn("← Quay lại", "bodyFocusWizard(1)")}${btn("Tiếp theo →", "bodyFocusWizard(3)", "red")}</div>`;
  } else if (wiz.step === 3) {
    const activeMus = wiz.focus === "custom" ? wiz.customMuscles : LIB_DATA.FOCUS_PRESETS[wiz.focus]?.muscles || [];
    html += `<h3>Bước 3 — Chạm nhóm cơ ưu tiên (tối đa 3)</h3>
      <p><small>Chạm trực tiếp vào vùng cơ trên hình để chọn/bỏ ưu tiên ★★★. Chọn nhóm sẽ tự chuyển sang chế độ Tùy chọn.</small></p>
      <details class="bm-map"><summary>Lọc theo nhóm cơ</summary><div class="flex">${btn("Mặt trước", "wiz.rearMap=false;bodyFocusWizard(3)", !wiz.rearMap ? "on" : "")}${btn("Mặt sau", "wiz.rearMap=true;bodyFocusWizard(3)", wiz.rearMap ? "on" : "")}</div>
      <div id="wizMap" style="margin:8px auto">${bodyMapSvg(activeMus, [], wiz.rearMap, true)}</div>
      <div class="badges">${activeMus.length ? activeMus.map((m) => `<span class="subpill prio">★★★ ${esc(muscleLabel(m))}</span>`).join("") : '<span class="subpill">Phát triển cân đối toàn thân</span>'}</div>
      <div class="flex">${btn("← Quay lại", "bodyFocusWizard(2)")}${btn("Tiếp theo →", "bodyFocusWizard(4)", "red")}</div>`;
  } else if (wiz.step === 4) {
    const allEqKeys = Object.keys(LIB_DATA.EQUIPMENT_VI);
    html += `<h3>Bước 4 — Môi trường, thiết bị & thời gian</h3>
      <div class="env-bar">${envs.map(([k, e]) => `<button type="button" class="${wiz.environment === k ? "on" : ""}" onclick="wizSelectEnv('${k}')">${esc(e.label)}</button>`).join("")}</div>
      <small>${esc(LIB_DATA.ENVIRONMENTS[wiz.environment]?.desc || "")}</small>
      <div class="flex" style="margin-top:8px">
        <label>Phút/buổi<input type="number" id="wMin" value="${wiz.min}" min="10" max="90" onchange="wiz.min=+this.value"></label>
        <label>Kinh nghiệm<select id="wLvl" onchange="wiz.level=this.value">${["Mới tập", "Trung cấp", "Nâng cao"].map((x) => `<option ${wiz.level === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      </div>
      <label>Kiểu chia lịch<select id="wSplit" onchange="wiz.split=this.value">${Object.entries(LIB_DATA.SPLITS).map(([k, v]) => `<option value="${k}" ${wiz.split === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
      <div class="grid">${dow.map((s, i) => `<button type="button" class="${wiz.days.includes(i) ? "on" : ""}" onclick="wizToggleDay(${i})">${s}</button>`).join("")}</div>
      <details><summary>Thiết bị có sẵn (${wiz.equipment.length} đã chọn)</summary><div class="chips" style="margin-top:8px">${allEqKeys.map((eq) => `<button type="button" class="pill ${wiz.equipment.includes(eq) ? "on" : ""}" onclick="wizToggleEq('${eq}')">${esc(LIB_DATA.EQUIPMENT_VI[eq])}</button>`).join("")}</div></details>
      <label class="check"><input type="checkbox" ${wiz.specialCondition ? "checked" : ""} onchange="wiz.specialCondition=this.checked">Đang chấn thương / mang thai / hạn chế vận động chưa đánh giá</label>
      <div class="flex">${btn("← Quay lại", "bodyFocusWizard(3)")}${btn("Xem trước giáo án →", "bodyFocusWizard(5)", "red")}</div>`;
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
    html += `<h3>Bước 5 — Xem trước giáo án tuần</h3>` +
      (wk.splitMismatch ? `<div class="alert-box">${esc(wk.splitMismatch)}</div>` : "") +
      wk.days.map((day) => day.isRestDay ? `<p><small>${day.dayName}: ${esc(day.kind)}</small></p>` : `<div class="info-box"><b>${day.dayName} · ${esc(day.kind)}</b> (${day.queue.length} hiệp · ~${Math.ceil(day.seconds / 60)}′)<br><small>${day.ids.map((id) => DB_MAP[id]?.name_vi || id).join(" · ") || esc(day.reason || "Không có bài phù hợp")}</small>${day.flags?.missing_pull ? `<br><small style="color:#de2036">${esc(day.reasons.at(-1))}</small>` : ""}</div>`).join("") +
      `<div class="flex">${btn("← Sửa lại", "bodyFocusWizard(4)")}${btn("✓ Xác nhận & Lưu lịch", "saveWizardPlan()", "red")}</div>`;
  }

  show("Body Focus · Cá nhân hóa", html);
  if ($("#wizMap")) {
    $("#wizMap").onclick = (e) => {
      const mus = e.target.dataset?.m;
      if (!mus) return;
      wiz.focus = "custom";
      const i = wiz.customMuscles.indexOf(mus);
      if (i >= 0) wiz.customMuscles.splice(i, 1);
      else if (wiz.customMuscles.length < 3) wiz.customMuscles.push(mus);
      else {
        wiz.customMuscles.shift();
        wiz.customMuscles.push(mus);
      }
      bodyFocusWizard(3);
    };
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
  if (!p) return quickSetup(0);
  const np = normalizeProfileV2(p);
  if (state.active)
    return show(
      "Đang có buổi tập",
      "Kết thúc buổi hiện tại trước khi đổi lịch." +
        btn("Tiếp tục", "start()", "wide red"),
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
      `<label>Hình thể mục tiêu<select id="focusSel">${focusKeys.map((k) => `<option value="${k}" ${np.focus === k ? "selected" : ""}>${esc(LIB_DATA.FOCUS_PRESETS[k].label)}</option>`).join("")}</select></label>` +
      `<label>Kiểu chia lịch<select id="splitSel">${Object.entries(LIB_DATA.SPLITS).map(([k, v]) => `<option value="${k}" ${np.split === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>` +
      '<div class=flex><label>Giờ tập<input type=time required id=at value="' +
      (p.time || "18:00") +
      '"></label>' +
      num("mins", "Phút · 10–90", p.min, 10, 90, 1, true) +
      "</div><div class=chips>" +
      [15, 30, 45, 60]
        .map((t) => btn(t + " phút", "$('#mins').value=" + t))
        .join("") +
      "</div><h2>Ngày tập</h2><div class=grid>" +
      checks("days", dow, p.days) +
      "</div>" +
      sel("level", "Kinh nghiệm", ["Mới tập", "Trung cấp", "Nâng cao"], p.level || "Trung cấp") +
      sel("gear", "Môi trường / Thiết bị chính", envLabels, envLabels.includes(currentGear) ? currentGear : "Gym & Máy") +
      num("rest", "Nghỉ (giây) · trống để theo bài", p.rest, 15, 300, 1) +
      `<details><summary>Thiết bị chi tiết (${np.equipment.length})</summary>${checks("eq", allEqLabels, np.equipment, allEqKeys)}</details>` +
      "<details><summary>Bài cần tránh</summary>" +
      checks("avoid", DB.map((e) => e.name_vi), np.avoidIds, DB.map((e) => e.id)) +
      "</details><details><summary>Mục tiêu mỗi ngày · tùy chọn</summary>" +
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
      "</details><label class=check><input type=checkbox id=specCond " +
      (np.specialCondition ? "checked" : "") +
      ">Có chấn thương / mang thai / hạn chế chưa đánh giá</label>" +
      "<small>Thông tin lưu trên trình duyệt này. Mỗi lần xác nhận sẽ tạo phiên bản mới.</small>",
    () => {
      const gVal = val("gear");
      const env =
        gVal === "Gym & Máy"
          ? "gym"
          : gVal === "Calisthenics"
            ? "calisthenics"
            : "home";
      let eqChecked = checkedStr("eq");
      // If user only changed #gear without touching detailed eq checkboxes, align preset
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
            "<p><b>" +
            dow[j] +
            " · " +
            r.kind +
            " · " +
            r.queue.length +
            " hiệp</b><br><small>" +
            (r.ids.map((id) => DB_MAP[id]?.name_vi || id).join(" · ") ||
              "Chưa có bài phù hợp") +
            "</small></p>"
          );
        })
        .join("");
      if (
        confirm(
          next.goal +
            " · " +
            next.min +
            " phút lúc " +
            next.time +
            "\n" +
            preview.replace(/<\/p>/g, "\n").replace(/<[^>]*>/g, "") +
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
  // Auto-sync detailed equipment checkboxes when #gear select changes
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

async function setEnvQuick(envKey) {
  if (state.active) return start();
  const p = profile();
  const next = {
    ...p,
    id: uid(),
    key: dateKey(),
    environment: envKey,
    gear: LIB_DATA.ENVIRONMENTS[envKey]?.label || "Gym & Máy",
    equipment: [...(LIB_DATA.ENVIRONMENTS[envKey]?.default_equipment || [])],
  };
  state.plans.push(next);
  if (!await save()) return;
  render();
}

async function setQuickMin(mins) {
  if (state.active) return start();
  const p = profile();
  state.plans.push({
    ...p,
    id: uid(),
    key: dateKey(),
    min: mins,
  });
  if (!await save()) return;
  render();
}

/* ==================== Live Workout Logging & Rest Timer ==================== */
function logger(idOrIdx) {
  const a = state.active;
  const exObj = resolveEx(idOrIdx);
  const eid = exObj.id;
  const last = lastPerfFor(eid);
  const needsKg = exObj.logging_type === "kg_reps";
  const isSec = exObj.logging_type === "seconds";
  const isMin = exObj.logging_type === "minutes";
  const unitLbl = isSec
    ? "Giây"
    : isMin
      ? "Phút"
      : exObj.per_side
        ? "Lần (Trái)"
        : "Số lần";
  const defVal =
    last?.reps ||
    a.targetReps?.[eid] ||
    (isSec ? 25 : isMin ? 5 : 10);

  return (
    "<div class=flex>" +
    (needsKg
      ? num(
          "kg",
          exObj.per_side ? "Tải mỗi bên (kg)" : "Tạ tổng (kg)",
          last?.kg ?? "",
          0,
          600,
          "any",
          false,
        )
      : "") +
    num("reps", unitLbl, defVal, 1, 3600, 1, true) +
    (exObj.per_side
      ? num("repsR", "Lần (Phải)", last?.right?.reps ?? defVal, 1, 3600, 1, false)
      : "") +
    "</div>" +
    '<details class="set-options" id="set-options"><summary>Tùy chọn hiệp · RIR và giờ nghỉ</summary>' +
    '<p><small>RIR là số lần bạn ước tính còn có thể thực hiện.</small></p>' +
    num("rir", "RIR", last?.rir ?? 2, 0, 10, 1) +
    num("breaks", "Nghỉ (giây)", a.rests?.[eid] || a.rests?.[idOrIdx] || 75, 15, 300, 1, true) +
    '</details>' +
    btn("Báo đau và dừng", "reportWorkoutPain()", "wide pain-stop") +
    (last
      ? "<small>Gần nhất · " +
        (last.kg != null ? last.kg + " kg × " : "") +
        last.reps +
        (isSec ? " giây" : isMin ? " phút" : " lần") +
        (last.rir != null ? " · RIR " + last.rir : "") +
        "</small>"
      : "") +
    btn("✓ Hoàn thành hiệp", "complete(" + a.count + ")", "wide red") +
    btn("Tạm dừng buổi tập", "pauseSession()", "wide") +
    btn("Kết thúc sớm", "finish(true)", "wide") +
    undoButton()
  );
}

function workoutHold(day = dateKey()) {
  const p = profile();
  if (!p) return "Hãy tạo hồ sơ trên máy trước khi tập.";
  if (state.flags[day + ":pain"] || p.abnormalPain)
    return "BetterMe đã tạm dừng buổi tập vì bạn báo đau bất thường. Đừng tiếp tục động tác gây đau.";
  if (p.specialCondition)
    return "Hồ sơ có lưu ý sức khỏe. BetterMe không tự đề xuất hoặc bắt đầu buổi tập cho hồ sơ này. Bạn vẫn xem được thư viện và nhật ký.";
  return "";
}
function showWorkoutHold(message) {
  const a = state.active;
  show("Tạm dừng tập luyện", `<p class="alert-box" role="status">${esc(message)}</p>
    ${a ? '<p>Các hiệp đã ghi được giữ nguyên.</p>' + btn("Kết thúc buổi tại đây", "finish(true)", "wide") : ""}
    ${btn("Đóng", "closeModal()", "wide")}`);
}
async function reportWorkoutPain() {
  if (saveBusy || blockedWrite) return;
  const a = state.active;
  if (!a || a.status === "paused") return;
  const now = Date.now();
  const day = dateKey() + ":pain";
  state.flags[day] = true;
  a.paused = now;
  a.status = "paused";
  a.rest = 0;
  const stored = await save({quiet:true});
  render();
  showWorkoutHold("Không ghi hiệp này. " + workoutHold() +
    (stored ? "" : " Chưa lưu được trạng thái tạm dừng trên thiết bị; đừng tải lại để tiếp tục tập."));
}
async function start(extra = false) {
  if (saveBusy || blockedWrite) return;
  const hold = workoutHold();
  if (hold) return showWorkoutHold(hold);
  let key = dateKey(),
    a = state.active;
  if (!a) {
    if (daily(key) && !extra) return go(3);
    let p = profile();
    let r = planned(p, key, extra ? { slot: "F1" } : {});
    if (r.blocked) return show("Lưu ý an toàn", `<div class="alert-box">${esc(r.reason)}</div>`);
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
      start: Date.now(),
      rest: 0,
      status: "in_progress",
      pausedMs: 0,
    };
  }
  if (a.paused) {
    a.pausedMs += Date.now() - a.paused;
    a.paused = 0;
  }
  a.status = "in_progress";
  if (!await save()) return;
  render();
  work();
}

async function startSingle(eid) {
  if (saveBusy || blockedWrite) return;
  const hold = workoutHold();
  if (hold) return showWorkoutHold(hold);
  if (state.active) return start();
  const p = profile();
  if (!DB_MAP[eid]) return;
  const exObj = resolveEx(eid);
  const restS = exObj.exercise_type === "main" ? 120 : 75;
  const reps = exObj.logging_type === "seconds" ? 25 : exObj.logging_type === "minutes" ? 5 : 10;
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
    start: Date.now(),
    rest: 0,
    status: "in_progress",
    pausedMs: 0,
  };
  if (!await save()) return;
  render();
  work();
}

function pauseSession() {
  let a = state.active;
  a.paused = Date.now();
  a.status = "paused";
  refresh();
}
const undoButton = () =>
  state.active.results.length ? btn("Hoàn tác hiệp", "undoSet()", "wide") : "";
async function undoSet() {
  let a = state.active;
  if (!a.results.pop()) return;
  a.count--;
  a.rest = 0;
  if (!await save()) return;
  render();
  work();
}
async function changeRest(skip){
  if (!state.active) return;
  state.active.rest=skip?0:state.active.rest+15000;
  if(await save() && skip) work();
}
async function flagFatigue(){state.flags[today]=!state.flags[today]; if(await save())render();}
function work() {
  let a = state.active;
  if (!a) return;
  if (saveBusy || blockedWrite) return;
  const hold = workoutHold();
  if (hold) return showWorkoutHold(hold);
  if (a.status === "paused") return;
  if (a.rest > Date.now()) {
    show(
      "✓ Đã ghi hiệp " + a.count,
      "<center id=clock></center>" +
        (a.queue[a.count]!=null ? '<div class="next-lift"><small>TIẾP THEO</small><b>' +
          esc(resolveEx(a.queue[a.count]).name_vi) + '</b><span>Hiệp ' +
          (a.count+1) + ' / ' + a.queue.length + '</span></div>' : "") +
        btn("+15 giây", "changeRest(false)", "wide") +
        btn("Bỏ qua nghỉ", "changeRest(true)", "wide red") +
        undoButton() +
        btn("Kết thúc sớm", "finish(true)", "wide"),
    );
    tick();
    return;
  }
  if (a.count === a.queue.length)
    return show(
      "Đã đủ hiệp",
      btn("Lưu buổi tập", "finish(false)", "wide red") + undoButton(),
    );
  let item = a.queue[a.count];
  a.sets = a.queue.filter((x) => x === item).length;
  demo(item, true);
}
function tick() {
  if (!d.open || !$("#clock") || !state.active) return;
  let a = state.active,
    s = Math.ceil((a.rest - Date.now()) / 1000);
  if (s <= 0) return work();
  $("#clock").innerHTML =
    ring(s / (a.duration || 45)) + "<h1>" + s + " giây</h1>";
}
async function complete(count) {
  let a = state.active;
  if (!a || a.status === "paused" || count !== a.count || a.rest > Date.now() || !$("#reps")) return;
  if ($("#painChk")?.checked) return reportWorkoutPain();
  if (saveBusy || blockedWrite) return;
  const hold = workoutHold();
  if (hold) return showWorkoutHold(hold);
  for (const el of d.querySelectorAll("input")) {
    if (!el.checkValidity()) {
      const options = el.closest("details");
      if (options) options.open = true;
      el.reportValidity();
      return;
    }
  }
  let item = a.queue[count];
  let exObj = resolveEx(item);
  let eid = exObj.id;
  const restVal = n("breaks") || 75;
  a.duration = a.rests[eid] = restVal;
  if (typeof item === "number") a.rests[item] = restVal;
  const kgVal = $("#kg") ? n("kg") : null;
  const repsVal = n("reps");
  const repsRVal = $("#repsR") ? n("repsR") || repsVal : null;
  a.results.push({
    id: a.id + "-" + count,
    i: item,
    exerciseId: eid,
    kg: kgVal,
    reps: repsVal,
    rir: n("rir"),
    left: exObj.per_side ? { kg: kgVal, reps: repsVal } : undefined,
    right: exObj.per_side ? { kg: kgVal, reps: repsRVal } : undefined,
    at: Date.now(),
  });
  a.count++;
  a.rest = a.count === a.queue.length ? 0 : Date.now() + 1000 * a.duration;
  if (!await save()) return;
  render();
  work();
}
let lastFinishReceipt = null;
function finishReceipt() {
  const x = lastFinishReceipt;
  if (!x || x.date !== dateKey()) return "";
  const label = x.status === "completed" ? "Đã lưu buổi tập" :
    x.status === "partially_completed" ? "Đã lưu buổi tập một phần" : "Đã bỏ qua buổi tập";
  return '<section class="finish-receipt" role="status"><b>' + label +
    '</b><span>' + x.count + ' / ' + x.total + ' hiệp đã ghi</span>' +
    btn("Xem tiến độ", "go(3)", "") + '</section>';
}
async function finish(early) {
  if (saveBusy || blockedWrite) return;
  let a = state.active;
  if (!a) return;
  if (
    early &&
    !confirm(a.count ? "Lưu kết quả một phần và kết thúc?" : "Bỏ qua buổi này?")
  )
    return;
  a.status = early
    ? a.count
      ? "partially_completed"
      : "skipped"
    : "completed";
  a.min = Math.round((Date.now() - a.start - (a.pausedMs || 0)) / 60000);
  if (BM_ATTENDANCE.isTraining(a)) a.attendanceDate = dateKey();
  state.logs.push(a);
  if (a.count > 0) {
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
  }
  state.active = null;
  const didSave = await save();
  if (!didSave) return;
  lastFinishReceipt = didSave ? {date:dateKey(),status:a.status,count:a.count,total:a.queue.length} : null;
  d.close();
  go(0);
}

/* ==================== Nutrition & Progress ==================== */
const meals = () => state.food.filter((x) => x.key === dateKey());
function water(ml = 250) {
  state.drinks.push({
    id: uid(),
    amountMl: ml,
    recordedAt: new Date().toISOString(),
    localDate: dateKey(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  refresh();
}
function removeRow(key, i) {
  if (confirm("Xóa bản ghi này?")) {
    state[key].splice(i, 1);
    refresh();
  }
}
function hydration() {
  form(
    "Nước uống",
    num("ml", "Lượng nước (ml)", 250, 1, 3000, 1, true) +
      state.drinks
        .map(
          (r, i) =>
            "<div class=row>" +
            short(r.localDate) +
            " · " +
            r.amountMl +
            " ml " +
            btn("Xóa", "removeRow('drinks'," + i + ")") +
            "</div>",
        )
        .reverse()
        .join(""),
    () => water(n("ml")),
    "Thêm nước",
  );
}
function add(weight = false, i = -1, copy = false) {
  let type = weight ? "weights" : "food",
    r = state[type][i] || {},
    base = r.base || {},
    edit = i >= 0 && !copy;
  form(
    weight ? "Cân nặng" : "Ghi bữa ăn",
    weight
      ? num("kg", "Cân nặng (kg)", r.value, 1, 600, "any", true)
      : '<label>Tên món<input id=food required maxlength=55 value="' +
          esc(r.name) +
          '"></label>' +
          sel("meal", "Bữa", ["Sáng", "Trưa", "Tối", "Phụ"], r.meal) +
          sel("prep", "Trạng thái", ["Chín", "Sống", "Đóng gói"], r.prep) +
          num("grams", "Khẩu phần (g)", r.g || 100, 1, 5000, "any", true) +
          "<b>Thông tin trên 100 g</b>" +
          num(
            "energy",
            "kcal trên nhãn",
            base.value ?? (r.base ? "" : r.value),
            0,
            2000,
          ) +
          "<div class=flex>" +
          ["p", "c", "f"]
            .map((k, i) =>
              num(k, ["Đạm", "Carbs", "Béo"][i] + " (g)", base[k], 0, 100),
            )
            .join("") +
          "</div><small>Nếu bỏ trống kcal, nhập đủ ba nhóm chất. Không rõ thành phần thì để trống.</small><p id=calc></p>",
    () => {
      let row = { id: edit ? r.id : uid(), key: edit ? r.key : dateKey() };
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
        ? fmt(f.value) + " kcal · " + fmt(f.p) + " g protein"
        : "";
    };
    $("form").oninput();
  }
}
function calculator() {
  form(
    "Ước tính năng lượng",
    "<small>Chỉ tham khảo cho người trưởng thành khỏe mạnh. Không tự đổi mục tiêu ăn uống.</small>" +
      sel("sex", "Nhóm công thức", ["Bỏ qua", "Nam", "Nữ"]) +
      num("age", "Tuổi", null, 1, 120, 1) +
      num("cm", "Chiều cao (cm)") +
      num("kg", "Cân nặng (kg)", state.weights.at(-1)?.value) +
      sel("pal", "Hệ số hoạt động ước tính", [
        "1.2 · Ít",
        "1.375 · Nhẹ",
        "1.55 · Vừa",
        "1.725 · Nhiều",
      ]) +
      "<label class=check><input id=ok type=checkbox>Tôi là người trưởng thành khỏe mạnh, không mang thai và không có hạn chế dinh dưỡng đặc biệt.</label><p id=out></p>",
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
        ? "BMI " +
          a.bmi +
          " · REE " +
          a.ree +
          " · TDEE " +
          a.tdee +
          " kcal/ngày"
        : "Chưa đủ điều kiện ước tính. Kiểm tra dữ liệu hoặc hỏi chuyên gia.";
    },
    "Tính thử",
  );
}
function nutritionCard() {
  let p = profile(),
    rows = meals();
  return (
    "<section><div class=row><b>Dinh dưỡng hôm nay</b>" +
    btn("+ Bữa ăn", "add()", "on") +
    "</div><h1>" +
    fmt(total(rows, "value")) +
    " <small>" +
    (p.kcal ? "/ " + p.kcal + " " : "") +
    "kcal</small></h1><div class=flex>" +
    ["protein", "carbs", "fat"]
      .map((k, i) => {
        let v = total(rows, ["p", "c", "f"][i]);
        return (
          "<div><small>" +
          ["Protein", "Carbs", "Fat"][i] +
          "</small><br><b>" +
          fmt(v) +
          "</b><small>" +
          (p[k] ? " / " + p[k] : "") +
          ' g</small><div class=bar style="visibility:' +
          (p[k] ? "visible" : "hidden") +
          '"><i style="width:' +
          (p[k] ? Math.min(100, (100 * v) / p[k]) : 0) +
          '%"></i></div></div>'
        );
      })
      .join("") +
    "</div>" +
    (!p.kcal ? btn("Đặt mục tiêu", "config()") : "") +
    (rows.some((f) => f.p == null || f.c == null || f.f == null)
      ? "<small> — Thiếu dữ liệu macro</small>"
      : "") +
    "</section>"
  );
}
function nutrition() {
  let saved = [
    ...new Map(state.food.map((f, i) => [f.name, i])).values(),
  ].reverse();
  return (
    nutritionCard() +
    "<section><h2>Nhật ký hôm nay</h2>" +
    meals()
      .map((f) => {
        let i = state.food.indexOf(f);
        return (
          "<div class=row><div>" +
          esc(f.meal) +
          " · " +
          esc(f.name) +
          "<br><small>" +
          fmt(f.value) +
          " kcal</small></div>" +
          btn("Sửa", "add(false," + i + ")") +
          btn("Xóa", "removeRow('food'," + i + ")") +
          "</div>"
        );
      })
      .join("") +
    "</section><section><h2>Món gần đây</h2>" +
    saved
      .map((i) =>
        btn(
          "+ " + esc(state.food[i].name),
          "add(false," + i + ",true)",
          "wide",
        ),
      )
      .join("") +
    btn("Ước tính BMI · REE · TDEE", "calculator()", "wide") +
    btn("Nhật ký nước", "hydration()", "wide") +
    "</section>"
  );
}
function progress() {
  let w = state.weights,
    avg = average(w, dateKey()),
    rows = w
      .filter((r) => r.key >= dateKey(1 - range) && r.key <= dateKey())
      .sort((a, b) => a.key.localeCompare(b.key)),
    v = rows.map((r) => r.value);
  let lo = Math.min(...v) - 1,
    hi = Math.max(...v) + 1;
  let pts = rows.map((r) => [
    10 +
      280 *
        (1 +
          (Date.parse(r.key) - Date.parse(dateKey())) / 86400000 / (range - 1)),
    10 + (90 * (hi - r.value)) / (hi - lo),
  ]);
  let week = state.logs.filter((x) => x.key >= dateKey(-6));
  const lastLog = [...state.logs].reverse().find((l) => (l.results || []).length);
  const rev = lastLog ? coachSessionReviewV2(lastLog, profile(), state.logs) : null;

  return (
    (rev
      ? `<section class="coach-card"><div class="row"><b>Tổng kết tuần & Nhóm cơ ưu tiên</b><small>${rev.headline}</small></div>` +
        rev.muscleLines
          .map(
            (ml) =>
              `<div class="coach-line"><span>${esc(ml.name)}</span><b>${ml.done} / ${ml.target} hiệp</b></div>`,
          )
          .join("") +
        `</section>`
      : "") +
    "<section><div class=row><b>Trung bình 7 ngày</b>" +
    btn(range + " ngày ↔", "range=range===7?30:7;render()") +
    "</div><h1>" +
    fmt(avg) +
    " kg</h1>" +
    (pts.length
      ? "<small>" +
        fmt(hi) +
        ' kg</small><svg viewBox="0 0 300 110" width="100%"><polyline points="' +
        pts.join(" ") +
        '" stroke="#de2036" stroke-width="3" fill="none"/>' +
        pts
          .map(
            ([x, y], i) =>
              '<circle cx="' +
              x +
              '" cy="' +
              y +
              '" r="5" fill="#de2036" onclick="add(true,' +
              w.indexOf(rows[i]) +
              ')"/>',
          )
          .join("") +
        "</svg><div class=row><small>" +
        fmt(lo) +
        " kg</small><small>" +
        short(dateKey(1 - range)) +
        " → " +
        short(dateKey()) +
        "</small></div>"
      : "Chưa có số đo trong kỳ") +
    btn("+ Ghi cân nặng", "add(true)", "wide red") +
    w
      .map(
        (r, i) =>
          "<div class=row>" +
          short(r.key) +
          " · " +
          fmt(r.value) +
          " kg" +
          btn("Sửa", "add(true," + i + ")") +
          btn("Xóa", "removeRow('weights'," + i + ")") +
          "</div>",
      )
      .reverse()
      .join("") +
    "</section><section><h2>7 ngày vừa qua</h2>" +
    week.filter((l) => !l.status || l.status === "completed").length +
    " buổi hoàn thành · " +
    fmt(volume(week.flatMap((l) => l.results || []))) +
    " kg tổng tải</section>" +
    state.logs
      .map(
        (l, i) =>
          "<details><summary>" +
          short(l.key) +
          " · " +
          esc(l.kind || "Buổi tập") +
          " · " +
          l.count +
          " hiệp · " +
          (l.status === "skipped"
            ? "Bỏ qua"
            : l.status === "partially_completed"
              ? "Một phần"
              : l.extra
                ? "Bổ sung"
                : "Hoàn thành") +
          "</summary>" +
          (l.results || [])
            .map((r) => {
              const exObj = resolveEx(r.exerciseId || r.i);
              return (
                "<p>" +
                esc(exObj.name_vi) +
                " · " +
                (r.kg != null ? r.kg + " kg × " : "") +
                r.reps +
                (exObj.logging_type === "seconds" ? " giây" : exObj.logging_type === "minutes" ? " phút" : " lần") +
                (r.rir != null ? " · RIR " + r.rir : "") +
                "</p>"
              );
            })
            .join("") +
          btn("Xóa buổi", "removeRow('logs'," + i + ")") +
          "</details>",
      )
      .reverse()
      .join("")
  );
}

/* ==================== Home, Training, Coach Views ==================== */
function calendar() {
  return (
    "<div class=week>" +
    dow
      .map((s, i) => {
        let k = dateKey(i - weekday(selected), new Date(selected + "T12:00"));
        return btn(
          s +
            "<b>" +
            Number(k.slice(-2)) +
            "</b>" +
            (daily(k) ? "✓" : profile().days.includes(i) ? "<i></i>" : "–"),
          "selected='" + k + "';render()",
          selected === k ? "selected" : "",
        );
      })
      .join("") +
    "</div>"
  );
}

function envBarHtml(np) {
  const envs = Object.entries(LIB_DATA.ENVIRONMENTS);
  return `<div class="env-bar">${envs
    .map(
      ([k, e]) =>
        `<button type="button" class="${np.environment === k ? "on" : ""}" onclick="setEnvQuick('${k}')">${esc(e.label)}</button>`,
    )
    .join("")}${btn("Body Focus ★", "bodyFocusWizard(0)", "pill")}</div>`;
}

// Adapted from compactWorkoutCard in upstream 72bf567. Keep local-first writes and safety gate.
function compactWorkoutCard(forToday=false) {
  const p=profile(), np=normalizeProfileV2(p), a=state.active;
  const k=a?.key||(forToday?dateKey():selected), r=a||planned(p,k), done=!a&&daily(k), now=k===dateKey();
  const hold=workoutHold(), ids=r.ids||[];
  const finished=!!done, rest=!a&&r.isRestDay, blocked=!!hold||!!r.blocked;
  const status=blocked?"TẠM DỪNG":finished?"ĐÃ HOÀN THÀNH":a?(a.status==="paused"?"ĐÃ TẠM DỪNG":"ĐANG TẬP"):rest?"NGÀY NGHỈ":"KẾ HOẠCH TẬP";
  const name=blocked?"Tập khi đã sẵn sàng":finished?"Đã hoàn thành buổi tập":rest?(now?"Hôm nay nghỉ theo lịch":"Ngày nghỉ theo lịch"):r.kind;
  const count=finished?done.count:a?a.count:0, total=a?.queue.length||r.queue?.length||0;
  const mins=Math.ceil((r.seconds||p.min*60)/60);
  const facts=blocked?esc(hold||r.reason):finished?esc((done.count||0)+" hiệp đã ghi"):rest?"Xem lịch để biết buổi tiếp theo.":esc(mins+" phút · "+ids.length+" bài · "+(a?count+"/"+total+" hiệp":total+" hiệp"));
  let cta="";
  if(blocked)cta=btn("Xem lưu ý an toàn","showWorkoutHold(workoutHold()||'Buổi tập chưa sẵn sàng cho cấu hình hiện tại.')","wide");
  else if(a)cta=btn("Tiếp tục buổi tập","start()","wide red");
  else if(!now)cta=btn("Về hôm nay","selected=dateKey();render()","wide");
  else if(finished)cta=btn("Xem tiến độ","go(3)","wide");
  else if(rest)cta=forToday?btn("Xem kế hoạch tuần","showTraining('plan')","wide"):btn("Về tổng quan","go(0)","wide");
  else if(ids.length)cta=btn("Bắt đầu tập · "+mins+" phút","start()","wide red");
  else cta=btn("Chỉnh lại lịch tập","quickSetup(0)","wide");
  const pct=total?Math.round(Math.min(1,count/total)*100):0;
  return `<section class="bm-session ${rest?"is-rest":""}" aria-label="Buổi tập ${forToday?"hôm nay":short(k)}">
    <span class="bm-kicker"><i aria-hidden="true"></i>${status}</span>
    <h2>${esc(name)}</h2><p>${facts}</p>
    ${a&&total?`<div class="bm-session-meter" role="progressbar" aria-label="Tiến độ buổi tập" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}"><span style="width:${pct}%"></span></div>`:""}
    ${cta}
    ${forToday&&!a&&!finished&&!rest&&!blocked&&ids.length?`<details class="today-exercises"><summary>Xem ${ids.length} bài trong buổi</summary><ol>${ids.map(i=>{const e=resolveEx(i);return `<li>${btn(esc(e.name_vi),`demo('${esc(e.id)}')`,"today-lift-link")}</li>`;}).join("")}</ol></details>`:""}
    ${!forToday&&r.flags?.missing_pull?`<p class="alert-box">${esc(r.reasons?.at(-1)||"Chưa có bài kéo phù hợp.")}</p>`:""}
    ${!forToday&&r.deferredSets?.length?`<p class="bm-note">Dời ${r.deferredSets.reduce((n,d)=>n+d.droppedSets,0)} hiệp phụ để vừa thời lượng.</p>`:""}
  </section>`;
}
function showTraining(view) {
  if(!["plan","library"].includes(view))return;
  trainingView=view;
  if(page!==1){go(1);return;}
  render();
  document.querySelector(`.bm-segment button[data-view="${view}"]`)?.focus({preventScroll:true});
}
function sessionMini() {
  const a=state.active, target=document.querySelector("#miniBar");
  const showMini=!!a&&page>=2&&!!profile();
  target.hidden=!showMini;
  document.body.classList.toggle("bm-has-mini",showMini);
  if(!showMini){target.innerHTML="";return;}
  const n=a.queue.length,lift=a.queue[a.count],label=lift==null?"Đủ hiệp · Chờ lưu":resolveEx(lift).name_vi;
  const hold=workoutHold();
  target.innerHTML=`<div><b>${esc(label)}</b><small>${hold||a.status==="paused"?"Tạm dừng · ":""}${a.count}/${n} hiệp</small></div>`+
    (hold?btn("Xem lưu ý","showWorkoutHold(workoutHold())",""):btn("Tiếp tục","start()","red"));
}
function advice() {
  let p = profile(),
    foods = meals(),
    tired = state.flags[today],
    lastTodayLog = [...state.logs].reverse().find((l) => l.key === today && l.status !== "skipped");

  if (lastTodayLog) {
    const rev = coachSessionReviewV2(lastTodayLog, p, state.logs);
    return (
      `<section class="coach-card"><div class="row"><b>BetterMe Coach · Đánh giá sau buổi</b><small>${rev.ruleId}</small></div>` +
      `<p><b>${esc(rev.headline)}</b></p>` +
      rev.muscleLines
        .map((ml) => `<div class="coach-line"><span>${esc(ml.name)}</span><b>${ml.done}/${ml.target} hiệp</b></div>`)
        .join("") +
      (rev.deltas.length
        ? `<p style="margin-top:8px"><small>${rev.deltas.map((d) => esc(d.text)).join(" ")}</small></p>`
        : "") +
      `<div class="info-box"><b>Đề xuất:</b> ${esc(rev.recommendation)}</div>` +
      btn("Xem tiến độ chi tiết →", "go(3)", "on") +
      `</section>`
    );
  }

  let [ruleId, reason, label, action] = coach(p, foods, tired, state.active);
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
  }
  let i = state.advice.indexOf(r);
  return (
    "<section><div class=row><b>BetterMe Coach</b><small>" +
    ruleId +
    "</small></div>" +
    (r.status === "dismissed"
      ? btn("Xem lại gợi ý", "respond(" + i + ",'pending')", "wide")
      : "<p>" +
        reason +
        "</p>" +
        btn(label + " →", "respond(" + i + ",'accepted');" + action, "on") +
        btn("Bỏ qua", "respond(" + i + ",'dismissed')")) +
    "</section>"
  );
}

async function respond(i, status) {
  state.advice[i].status = status;
  if (!await save()) return;
  render();
}

function attendanceCard(detail = false) {
  const info = BM_ATTENDANCE.summarize(dateKey(), state.checkins, state.logs);
  const label = {trained:"Đã tập", checked:"Đã điểm danh", "":"Chưa điểm danh"};
  const days = info.weeks.map((x,i)=>`<li class="${x.status || "idle"} ${x.future ? "future" : ""}" aria-label="${dow[i]}, ${short(x.key)}: ${x.future ? "chưa tới ngày" : label[x.status]}"><span>${dow[i]}</span><b>${x.status==="trained"?"T":x.status==="checked"?"✓":"·"}</b></li>`).join("");
  return `<section class="attendance-card" aria-label="Điểm danh tập luyện">
    <div class="row"><div><small>NHỊP TẬP CỦA BẠN</small><h2>${info.current} ngày liên tiếp</h2></div><span class="attendance-pill">${info.today ? label[info.today] : "Hôm nay"}</span></div>
    <ol class="attendance-week" aria-label="Tuần này">${days}</ol>
    <p class="attendance-legend">✓ Điểm danh · T Hoàn thành buổi tập</p>
    <div class="row"><small>${info.weekTrained} ngày tập tuần này${detail ? " · Kỷ lục " + info.best + " ngày" : ""}</small>${info.today ? "" : btn("Điểm danh hôm nay","checkInToday()","red")}</div>
    ${detail ? "<p class=attendance-legend>Điểm danh ngày nghỉ vẫn giữ chuỗi. Chỉ buổi hoàn thành có hiệp đã ghi mới tính là ngày tập.</p>" : ""}
  </section>`;
}
async function checkInToday() {
  if (saveBusy || blockedWrite) return;
  const next = BM_ATTENDANCE.mark(dateKey(), state.checkins, state.logs);
  if (!next) return render();
  const before = state.checkins;
  state.checkins = next;
  if (!await save()) { state.checkins = before; return; }
  render();
  const card = $(".attendance-card");
  if (card) { card.tabIndex = -1; card.focus({preventScroll:true}); }
}

function home() {
  const p=profile(), np=normalizeProfileV2(p);
  return `<div class="bm-heading"><div><small>${esc(new Date().toLocaleDateString("vi-VN",{weekday:"long",month:"long",day:"numeric"}))}</small>
    <h1>${state.identity?.name ? "Chào "+esc(state.identity.name) : "Hôm nay"}</h1></div><span class="bm-device">Lưu trên máy</span></div>
    ${compactWorkoutCard(true)}${finishReceipt()}${attendanceCard()}${backupNudge()}
    <details class="today-settings"><summary>Lịch tuần & tùy chỉnh</summary>${calendar()}${envBarHtml(np)}</details>
    <details class="today-settings"><summary>Coach & dinh dưỡng</summary>${advice()}${nutritionCard()}</details>
    <div class="tiles bm-secondary">
      ${btn("<small>Nước uống</small><strong>"+fmt(waterOn(state.drinks,today))+" ml</strong><b>+250 ml</b>","water()")}
      ${btn("<small>Cân nặng</small><strong>"+(state.weights.length?fmt(state.weights.at(-1).value)+" kg":"Chưa ghi")+"</strong><b>Ghi số đo</b>","add(true)")}
    </div>`;
}
function training() {
  const p = profile();
  const np = normalizeProfileV2(p);
  const r = state.active || planned(p, selected);
  const wk = planWeekV2(p, state.logs);
  const full60 = !r.isRestDay && p.min < 60 ? planSessionV2({ ...p, min: 60 }, selected, state.logs, { minutes: 60 }) : null;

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
    if (filterMuscle !== "all" && !e.primary_muscles.includes(filterMuscle) && !e.secondary_muscles.includes(filterMuscle))
      return false;
    if (filterEnv === "calisthenics") {
      const caliEq = new Set(["wall", "pullup_bar", "dip_bars", "low_bar"]);
      if (!e.equipment_all.every((eq) => caliEq.has(eq))) return false;
    } else if (filterEnv === "home") {
      const homeEq = new Set(["wall", "chair", "db", "bench", "band", "anchor", "high_anchor", "pullup_bar"]);
      if (!e.equipment_all.every((eq) => homeEq.has(eq))) return false;
    } else if (filterEnv === "gym") {
      if (e.equipment_all.length === 0 && e.id !== "squat" && e.id !== "plank") return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const hay = (e.name_vi + " " + e.name_en + " " + e.primary_muscles.map(muscleLabel).join(" ")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeMus = filterMuscle === "all" ? np.priorityMuscles : [filterMuscle];

  const segmented = `<div class="bm-segment" role="group" aria-label="Chế độ tập luyện">
      <button type="button" data-view="plan" aria-pressed="${trainingView==="plan"}" onclick="showTraining('plan')">Kế hoạch</button>
      <button type="button" data-view="library" aria-pressed="${trainingView==="library"}" onclick="showTraining('library')">Thư viện · ${DB.length}</button>
    </div>`;
  const planContent =
    compactWorkoutCard() +
    '<section class="bm-week"><h2>Lịch trong tuần</h2>'+calendar()+
    '<details class="today-settings"><summary>Thời lượng và thiết bị</summary>'+
    '<div class="chips">'+[20,30,45,60].map(t=>btn(t+' phút','setQuickMin('+t+')',p.min===t?'on':'')).join("")+'</div>'+envBarHtml(np)+'</details></section>'+

    `<details open><summary>Danh sách buổi tập (${r.ids.length} bài)</summary>` +
    (r.ids.length ? list(r.ids) : `<p><small>${esc(r.reason || "Không có bài tập.")}</small></p>`) +
    (!state.active && !daily(selected) && r.ids.length
      ? `<div class="chips" style="margin-top:8px">` +
        r.ids
          .map((eid) =>
            replaceCandidatesV2(eid, r, p).length
              ? btn("Đổi · " + esc(resolveEx(eid).name_vi), "openSwapSheet('" + esc(eid) + "')", "pill")
              : "",
          )
          .join("") +
        `</div>`
      : "") +
    (full60 && r.deferredSets?.length
      ? `<details style="margin:10px 0;padding:10px"><summary>So sánh rút gọn thời gian (60′ → ${p.min}′)</summary>
          <table class="tbl"><tr><th>Bài tập</th><th>60′</th><th>${p.min}′</th></tr>
          ${full60.work
            .map((fw) => {
              const cur = r.work.find((w) => w.id === fw.id);
              return `<tr><td>${esc(DB_MAP[fw.id]?.name_vi || fw.id)}</td><td>${fw.sets} hiệp</td><td>${cur ? cur.sets + " hiệp" : "—"}</td></tr>`;
            })
            .join("")}
          </table></details>`
      : "") +
    `</details>` +
    `<details><summary>Lịch tuần & Khối lượng nhóm cơ (${np.days.length} buổi)</summary>` +
    wk.days
      .map(
        (dDay) =>
          `<div class="coach-line"><span><b>${dDay.dayName}</b> · ${esc(dDay.kind)}</span><small>${dDay.isRestDay ? "Nghỉ" : dDay.queue.length + " hiệp · ~" + Math.ceil(dDay.seconds / 60) + "′"}</small></div>`,
      )
      .join("") +
    `<p style="margin-top:8px"><b>Phân bổ hiệp trực tiếp / tuần</b></p>` +
    Object.entries(wk.weeklySetsByMuscle)
      .sort((a, b) => b[1] - a[1])
      .map(([mKey, sets]) => {
        const tgt = LIB_DATA.WEEKLY_VOLUME_TARGETS?.[mKey];
        return `<div class="coach-line"><span>${esc(muscleLabel(mKey))} ${tgt ? `<small>${tgt.badge}</small>` : ""}</span><b>${sets} hiệp ${tgt ? `/ ${tgt.range[0]}–${tgt.range[1]}` : ""}</b></div>`;
      })
      .join("") +
    `</details>`;
  if(trainingView==="plan") return segmented+planContent;
  return (segmented + videoSpotlight() +
    `<section id="exercise-library"><h2>Thư viện động tác</h2><p id="libCount" role="status">${filteredLib.length}/${DB.length} bài</p>
      <input class="search-box" id="libSearch" aria-label="Tìm bài tập" placeholder="Tìm bài tập (VD: vai, squat, kéo xô...)" value="${esc(searchQuery)}" oninput="searchQuery=this.value;renderLibList()"/>
      <details class="bm-map"><summary>Lọc theo nhóm cơ</summary><div class="flex">${btn("Mặt trước", "atlasBack=false;render()", !atlasBack ? "on" : "")}${btn("Mặt sau", "atlasBack=true;render()", atlasBack ? "on" : "")}</div>
      <div id="atlas">${bodyMapSvg(activeMus, [], atlasBack, true)}</div></details>
      <div class="env-bar">${[["all", "Mọi thiết bị"], ["gym", "Gym máy"], ["home", "Tại nhà"], ["calisthenics", "Calisthenics"]].map(([k, lbl]) => `<button type="button" class="${filterEnv === k ? "on" : ""}" onclick="filterEnv='${k}';render()">${lbl}</button>`).join("")}</div>
      <div class="chips">${muscleFilters.map(([k, lbl]) => btn(lbl, `filterMuscle='${k}';render()`, filterMuscle === k ? "on" : "")).join("")}</div>
      <div id="libList">${libraryResults(filteredLib)}</div>
    </section>`
  );
}

function libraryResults(rows){return rows.length?list(rows.map(e=>e.id)):'<p class="bm-note">Không tìm thấy bài. Thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>';}
function renderLibList() {
  const el = $("#libList");
  if (!el) return;
  const q = searchQuery.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const rows = DB.filter((e) => {
    if (filterMuscle !== "all" && !e.primary_muscles.includes(filterMuscle) && !e.secondary_muscles.includes(filterMuscle))
      return false;
    if (q) {
      const hay = (e.name_vi + " " + e.name_en + " " + e.primary_muscles.map(muscleLabel).join(" ")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  el.innerHTML = libraryResults(rows);
  const count=$("#libCount");if(count)count.textContent=rows.length+"/"+DB.length+" bài";
}

function coachPage() {
  const p = profile();
  const np = normalizeProfileV2(p);
  return (
    advice() +
    "<section><h2>" +
    esc(p.goal) +
    " · " +
    esc(LIB_DATA.FOCUS_PRESETS[np.focus]?.label || "Cân đối") +
    "</h2><small>Gợi ý theo quy tắc trên thiết bị · " +
    state.plans.length +
    " phiên bản đã lưu · Môi trường: " +
    esc(LIB_DATA.ENVIRONMENTS[np.environment]?.label || "Gym") +
    "</small>" +
    btn("Mở Body Focus (5 bước)", "bodyFocusWizard(0)", "wide red") +
    btn("Chỉnh nhanh mục tiêu & lịch", "config()", "wide") +
    btn(
      state.flags[today] ? "Đã báo mệt · Hoàn tác" : "Hôm nay tôi thấy mệt",
      "flagFatigue()",
      "wide",
    ) +
    btn(
      np.shoulderFatigued ? "Vai đã hết mỏi · Hoàn tác" : "Vai còn mỏi sau buổi Push (điều chỉnh T7 → T4)",
      "toggleShoulderFatigue()",
      "wide",
    ) +
    `<details style="margin-top:10px"><summary>Chu kỳ tăng cơ 8 tuần & RIR tham khảo</summary>
      <table class="tbl"><tr><th>Tuần</th><th>Giai đoạn</th><th>RIR</th></tr>
      ${LIB_DATA.MESOCYCLE_8W.map((w) => `<tr><td>Tuần ${w.week}</td><td>${esc(w.phase)}</td><td>${w.rir}</td></tr>`).join("")}
      </table><small>Ghi chú: RIR 1–3 giúp tối ưu tăng cơ mà vẫn kiểm soát mệt mỏi (chỉ tăng tải khi đủ 2 buổi đạt trần reps với RIR ≥ 2).</small></details>` +
    state.plans
      .map(
        (pl) =>
          "<p><small>" +
          short(pl.key) +
          " · " +
          esc(pl.goal) +
          " · " +
          esc(LIB_DATA.FOCUS_PRESETS[pl.focus]?.label || "Cân đối") +
          " · " +
          pl.min +
          " phút</small></p>",
      )
      .reverse()
      .slice(0, 6)
      .join("") +
    "</section>"
  );
}

async function toggleShoulderFatigue() {
  const p = profile();
  state.plans.push({
    ...p,
    id: uid(),
    key: dateKey(),
    shoulderFatigued: !p.shoulderFatigued,
  });
  if (!await save()) return;
  render();
}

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
  sessionMini();
  $("nav").hidden=!profile();
  if(!profile()){
    m.innerHTML='<section class="first-profile"><div class="bm-intro"><small class="bm-kicker"><i aria-hidden="true"></i> KHỞI ĐỘNG</small><h1>Lịch tập theo<br>nhịp của bạn.</h1><p>Trả lời vài câu ngắn để chọn lịch đúng mục tiêu. Xem trước tuần đầu rồi mới lưu.</p></div><div class="bm-intro-actions">'+
      btn("Tìm lịch tập của tôi","quickSetup(0)","wide red")+btn("Khôi phục từ bản sao lưu","openBackup()","wide")+'<p class="bm-note">Không cần tài khoản. Lịch và tiến độ chỉ lưu trong trình duyệt này.</p></div></section>';
    return;
  }
  m.innerHTML =
    (page ? "<h1>" + tabs[page] + "</h1>" : "") +
    (page === 3 ? attendanceCard(true) : "") +
    [home, training, nutrition, progress, coachPage][page]();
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
  if ($("#atlas"))
    $("#atlas").onclick = (e) => {
      let mus = e.target.dataset?.m;
      if (mus) {
        filterMuscle = filterMuscle === mus ? "all" : mus;
        render();
      }
    };
}

reduce.onchange = () => {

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
render();
// Private hosted preview: no offline cache; respect the sign-in gate.

function planned(p, k, opts = {}) {
  let r = planSessionV2(p, k, state.logs, opts);
  let change = state.change?.[k];
  const pid = p.id || "initial";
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
      r.seconds = calcSessionSeconds(r.work, DB_MAP, p.min || 45, LIB_DATA.RULES.draft_defaults);
    }
  }
  return r;
}

function swap(eid) {
  openSwapSheet(eid);
}
