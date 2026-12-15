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

restore(state);
for (let e of catalog.slice(6)) {
  names.push(e.muscle);
  ex.push(e.name);
}
let today = dateKey(),
  selected = today,
  range = 7;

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
function refresh() {
  save();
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
  if (typeof RIG !== "undefined" && RIG.has(exObj.id)) {
    return `<div class="thumb">${RIG.render(exObj.id, 1.5, { width: 64, height: 80, label: exObj.name_vi })}</div>`;
  }
  if (exObj.media?.poster) {
    return `<div class="thumb"><img src="${exObj.media.poster}" alt="${esc(exObj.name_vi)}" loading="lazy"/></div>`;
  }
  if (exObj.legacyIdx != null) {
    return `<div class="thumb">${figure(exObj.legacyIdx, 0.7)}</div>`;
  }
  return `<div class="thumb">${RIG.render("_default", 0, { width: 64, height: 80 })}</div>`;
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
  h.onpointerup = (e) => {
    d.style.transform = "";
    if (e.clientY - y > 75) closeModal();
  };
}

function closeModal() {
  const v = $("#exVideo");
  if (v) v.pause();
  d.close();
}
d.addEventListener("close", () => {
  const v = $("#exVideo");
  if (v) v.pause();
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

  const hasRig = typeof RIG !== "undefined" && RIG.has(eid);
  const hasVideo = !!exObj.media?.video && !forceRig;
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
    <div class="player-wrap" id="playerBox">
      <span class="phase-pill" id="phaseTag">${reduce.matches ? "Tĩnh (Giảm chuyển động)" : phaseNameAt(0)}</span>
      <div id="playerStage" style="width:100%;height:100%"></div>
    </div>
    <div class="scrub-row">
      <small id="timeLbl">0.0s</small>
      <input type="range" id="scrubber" min="0" max="4" step="0.05" value="0" aria-label="Thanh thời gian động tác"/>
      <small>4.0s</small>
    </div>
    <div class="ctrl-bar">
      <button type="button" id="pause" onclick="togglePlay()">${play ? "Tạm dừng" : "Phát mẫu"}</button>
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
      <b>Kỹ thuật 3 bước</b>
      <ol class="steps-ol">${exObj.phase_vi.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <small><b>Nhịp thở:</b> ${esc(exObj.breathing_vi)}</small>
    </div>
    <div class="alert-box">
      <b>Lỗi cần tránh:</b> ${esc(exObj.mistakes_vi)}
    </div>
    <div class="info-box">
      <div class="row">
        <b>Hiệu suất & Tăng tạ kép</b>
        <span class="subpill ${dp.state === "consider_increase" ? "ok" : dp.state === "stop" ? "prio" : ""}">${esc(dp.label)}</span>
      </div>
      <small>${last ? `Gần nhất: ${last.kg != null ? last.kg + " kg × " : ""}${last.reps} ${exObj.logging_type === "seconds" ? "giây" : exObj.logging_type === "minutes" ? "phút" : "lần"}${last.rir != null ? " · RIR " + last.rir : ""}` : "Chưa có lịch sử bài này."} — ${esc(dp.reason)}</small>
    </div>
    ${!live ? `
      <div class="flex">
        ${showSwapBtn ? btn("Đổi bài tương đương", `openSwapSheet('${esc(eid)}')`, "") : ""}
        ${btn(inSession ? "Bắt đầu tập buổi này →" : "Tập bài này ngay", inSession ? "start()" : `startSingle('${esc(eid)}')`, "red")}
      </div>
    ` : ""}
  `;

  show(exObj.name_vi, body);
  mountPlayer(exObj, hasRig, hasVideo);
}

function mountPlayer(exObj, hasRig, hasVideo) {
  const stage = $("#playerStage");
  const scrub = $("#scrubber");
  const timeLbl = $("#timeLbl");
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

  const useVideo = hasVideo && !!videoSrc && (!mirrorSide || !!exObj.media?.video_right) && !reduce.matches;
  if (useVideo) {
    stage.innerHTML = `<video id="exVideo" src="${esc(videoSrc)}" poster="${esc(posterSrc || "")}" muted loop playsinline preload="metadata"></video>`;
    const v = $("#exVideo");
    v.playbackRate = speed;
    v.onerror = () => {
      mountPlayer(exObj, hasRig, false);
    };
    if (play) v.play().catch(() => {});
    v.ontimeupdate = () => {
      if (!v.isConnected) return;
      animTime = v.currentTime || 0;
      if (scrub) scrub.value = String(animTime % 4);
      if (timeLbl) timeLbl.textContent = (animTime % 4).toFixed(1) + "s";
      if (phaseTag) phaseTag.textContent = phaseNameAt(animTime % 4);
    };
    scrub.oninput = () => {
      const valT = +scrub.value;
      v.currentTime = valT;
      animTime = valT;
      if (timeLbl) timeLbl.textContent = valT.toFixed(1) + "s";
      if (phaseTag) phaseTag.textContent = phaseNameAt(valT);
    };
    return;
  }

  // Reduce motion static poster / frame OR live SVG rig animation
  if (reduce.matches) {
    if (posterSrc && (!mirrorSide || !!exObj.media?.poster_right)) {
      stage.innerHTML = `<img src="${esc(posterSrc)}" alt="${esc(exObj.name_vi)}"/>`;
    } else if (hasRig) {
      stage.innerHTML = RIG.render(exObj.id, 1.5, { mirror: mirrorSide, label: exObj.name_vi });
    } else if (exObj.legacyIdx != null) {
      stage.innerHTML = figure(exObj.legacyIdx, 0.7);
    }
    if (phaseTag) phaseTag.textContent = "Tĩnh (Giảm chuyển động)";
    return;
  }

  const drawRigAt = (t) => {
    animTime = ((t % 4) + 4) % 4;
    if (hasRig) {
      stage.innerHTML = RIG.render(exObj.id, animTime, { mirror: mirrorSide, label: exObj.name_vi });
    } else if (exObj.legacyIdx != null) {
      stage.innerHTML = figure(exObj.legacyIdx, (1 - Math.cos((Math.PI * animTime) / 2)) / 2);
    }
    if (scrub) scrub.value = animTime.toFixed(2);
    if (timeLbl) timeLbl.textContent = animTime.toFixed(1) + "s";
    if (phaseTag) phaseTag.textContent = phaseNameAt(animTime);
  };

  drawRigAt(animTime);
  scrub.oninput = () => {
    play = false;
    if ($("#pause")) $("#pause").textContent = "Phát mẫu";
    drawRigAt(+scrub.value);
  };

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
  if ($("#pause")) $("#pause").textContent = play ? "Tạm dừng" : "Phát mẫu";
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
  mountPlayer(exObj, typeof RIG !== "undefined" && RIG.has(exObj.id), !!exObj.media?.video && !forceRig);
  if ($("#sideBtn")) $("#sideBtn").textContent = mirrorSide ? "Bên phải" : "Bên trái";
}

function toggleFullscreen() {
  const el = $("#playerBox");
  if (!el) return;
  if (document.fullscreenElement) document.exitFullscreen?.();
  else if (el.requestFullscreen) el.requestFullscreen().catch(() => d.requestFullscreen?.());
  else d.requestFullscreen?.();
}

/* ==================== Exercise List & Replacement ==================== */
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
      return `<button type="button" class="item" onclick="demo('${esc(e.id)}')">${renderThumb(e)}<span><b>${esc(e.name_vi)}</b>${setsInfo}<small>${esc(musTxt)} · ${esc(eqTxt)}</small></span>›</button>`;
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
      <div class="flex">${btn("Mặt trước", "wiz.rearMap=false;bodyFocusWizard(3)", !wiz.rearMap ? "on" : "")}${btn("Mặt sau", "wiz.rearMap=true;bodyFocusWizard(3)", wiz.rearMap ? "on" : "")}</div>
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

function setEnvQuick(envKey) {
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
    num("rir", "RIR", last?.rir ?? 2, 0, 10, 1) +
    "</div>" +
    num("breaks", "Nghỉ (giây)", a.rests?.[eid] || a.rests?.[idOrIdx] || 75, 15, 300, 1, true) +
    `<label class=check><input type=checkbox id=painChk ${state.flags[today + ":pain"] ? "checked" : ""}>Báo đau bất thường ở động tác này</label>` +
    (last
      ? "<small>Gần nhất · " +
        (last.kg != null ? last.kg + " kg × " : "") +
        last.reps +
        (isSec ? " giây" : isMin ? " phút" : " lần") +
        (last.rir != null ? " · RIR " + last.rir : "") +
        "</small>"
      : "") +
    btn("✓ Hoàn thành hiệp", "complete(" + a.count + ")", "wide red") +
    btn("Tạm dừng", "pauseSession()", "wide") +
    btn("Kết thúc sớm", "finish(true)", "wide") +
    undoButton()
  );
}

function start(extra = false) {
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
  save();
  render();
  work();
}

function startSingle(eid) {
  if (state.active) return start();
  const p = profile();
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
  save();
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
function undoSet() {
  let a = state.active;
  if (!a.results.pop()) return;
  a.count--;
  a.rest = 0;
  save();
  render();
  work();
}
function work() {
  let a = state.active;
  if (a.rest > Date.now()) {
    show(
      "✓ Đã ghi hiệp " + a.count,
      "<center id=clock></center>" +
        btn("+15 giây", "state.active.rest+=15000;save()", "wide") +
        btn("Bỏ qua nghỉ", "state.active.rest=0;save();work()", "wide red") +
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
function complete(count) {
  let a = state.active;
  if (!a || count !== a.count || a.rest > Date.now() || !$("#reps")) return;
  for (let el of d.querySelectorAll("input")) if (!el.reportValidity()) return;
  let item = a.queue[count];
  let exObj = resolveEx(item);
  let eid = exObj.id;
  if ($("#painChk")?.checked) {
    state.flags[today + ":pain"] = true;
  }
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
  save();
  render();
  work();
}
function finish(early) {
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
  refresh();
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

function hero() {
  let p = profile(),
    np = normalizeProfileV2(p),
    a = state.active,
    k = a?.key || selected,
    r = a || planned(p, k),
    done = !a && daily(k),
    now = k === today;
  const focusLabel = LIB_DATA.FOCUS_PRESETS[np.focus]?.label || "Cân đối";
  const focusMus = np.priorityMuscles.map(muscleLabel).join(" · ");
  return (
    "<section class=hero><div class=row><div><div class=tag>" +
    (done
      ? "✓ ĐÃ HOÀN THÀNH"
      : a
        ? "ĐÃ GHI " + a.count + " / " + a.queue.length + " HIỆP"
        : now
          ? "KẾ HOẠCH HÔM NAY · " + esc(focusLabel.toUpperCase())
          : "LỊCH " + short(k)) +
    "</div><h1>" +
    esc(done ? done.kind : r.kind) +
    "</h1><small>" +
    (done
      ? done.count + " hiệp"
      : r.ids.length
        ? r.ids.length +
          " bài · " +
          r.queue.length +
          " hiệp" +
          (r.seconds ? " · khoảng " + Math.ceil(r.seconds / 60) + "′" : "") +
          (focusMus ? " · Ưu tiên: " + esc(focusMus) : "")
        : esc(r.reason || "Ngày nghỉ / chưa xếp bài")) +
    '</small><div class="chips" style="margin-top:10px">' +
    [30, 45, 60]
      .map((t) =>
        btn(
          t + "′",
          "setQuickMin(" + t + ")",
          p.min === t ? "red" : "",
        ),
      )
      .join("") +
    btn("Tùy chỉnh", "config()") +
    "</div></div>" +
    muscleArtForSession(done ? done.ids : r.ids) +
    "</div>" +
    (r.flags?.missing_pull
      ? `<div class="alert-box" style="margin-top:10px">${esc(r.reasons.at(-1))}</div>`
      : "") +
    (r.deferredSets?.length
      ? `<div class="info-box" style="color:#181a21;margin-top:10px"><b>Tối ưu ${p.min}′:</b> Đã giữ nhóm cơ ưu tiên và dời ${r.deferredSets.reduce((s, d) => s + d.droppedSets, 0)} hiệp phụ (${r.deferredSets.map((d) => esc(d.name_vi)).join(", ")}).</div>`
      : "") +
    (a
      ? btn("Tiếp tục tập luyện", "start()", "wide red")
      : !now
        ? btn("Về hôm nay", "selected=today;render()", "wide red")
        : done
          ? btn("Xem kết quả", "go(3)", "wide red") +
            btn("Tập bổ sung", "start(true)", "wide")
          : r.ids.length
            ? btn("Bắt đầu tập luyện　→", "start()", "wide red")
            : r.isRestDay
              ? btn("Tập bổ sung hôm nay", "start(true)", "wide")
              : btn("Mở Body Focus / Chỉnh lịch", "bodyFocusWizard(0)", "wide red")) +
    "</section>"
  );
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
    save();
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

function respond(i, status) {
  state.advice[i].status = status;
  save();
  render();
}

function home() {
  let h = new Date().getHours(),
    p = profile(),
    np = normalizeProfileV2(p);
  return (
    "<small>" +
    new Date().toLocaleDateString("vi-VN", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }) +
    "</small><h1>Chào buổi " +
    (h < 11 ? "sáng" : h < 14 ? "trưa" : h < 18 ? "chiều" : "tối") +
    "!</h1>" +
    envBarHtml(np) +
    calendar() +
    hero() +
    advice() +
    nutritionCard() +
    "<div class=tiles>" +
    btn(
      "<small>Nước uống</small><strong>" +
        fmt(waterOn(state.drinks, today)) +
        " ml</strong><b>+250 ml</b>" +
        (p.water ? " / " + p.water : ""),
      "water()",
    ) +
    btn(
      "<small>Cân nặng</small><strong>" +
        fmt(state.weights.at(-1)?.value) +
        " kg</strong><b>Ghi số đo ↗</b>",
      "add(true)",
    ) +
    "</div>"
  );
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

  return (
    envBarHtml(np) +
    calendar() +
    hero() +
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
    `</details>` +
    `<section><h2>Thư viện động tác (${filteredLib.length}/${DB.length})</h2>
      <input class="search-box" id="libSearch" placeholder="Tìm bài tập (VD: vai, squat, kéo xô...)" value="${esc(searchQuery)}" oninput="searchQuery=this.value;renderLibList()"/>
      <div class="flex">${btn("Mặt trước", "atlasBack=false;render()", !atlasBack ? "on" : "")}${btn("Mặt sau", "atlasBack=true;render()", atlasBack ? "on" : "")}</div>
      <div id="atlas">${bodyMapSvg(activeMus, [], atlasBack, true)}</div>
      <div class="env-bar">${[["all", "Mọi thiết bị"], ["gym", "Gym máy"], ["home", "Tại nhà"], ["calisthenics", "Calisthenics"]].map(([k, lbl]) => `<button type="button" class="${filterEnv === k ? "on" : ""}" onclick="filterEnv='${k}';render()">${lbl}</button>`).join("")}</div>
      <div class="chips">${muscleFilters.map(([k, lbl]) => btn(lbl, `filterMuscle='${k}';render()`, filterMuscle === k ? "on" : "")).join("")}</div>
      <div id="libList">${list(filteredLib.map((e) => e.id))}</div>
    </section>`
  );
}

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
  el.innerHTML = list(rows.map((e) => e.id));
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
      "state.flags[today]=!state.flags[today];save();render()",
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
  m.innerHTML =
    (page ? "<h1>" + tabs[page] + "</h1>" : "") +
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
  play = !reduce.matches;
  if ($("#pause")) $("#pause").textContent = play ? "Tạm dừng" : "Phát mẫu";
  const v = $("#exVideo");
  if (v && reduce.matches) v.pause();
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
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js");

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
