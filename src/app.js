const $ = (s) => document.querySelector(s),
  d = $("dialog"),
  m = $("main"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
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
  filter = -1;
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
function body(ids, back = false) {
  return (
    '<div class=map><svg viewBox="0 0 128 214" aria-label="Nhóm cơ nhìn từ trước" role=img><ellipse cx="64" cy="16" rx="12" ry="15" fill="#aab1bf"/>' +
    [1, -1]
      .map(
        (k) =>
          '<g transform="translate(64 0) scale(' +
          k +
          ' 1)" stroke="#30343e" stroke-width="1.2" fill="#acb4c2"><path d="M-1 29L8 26L10 34L32 41L43 76L57 111L55 127L48 124L45 111L30 82L25 65L18 93L25 112L20 157L23 174L17 198L23 209L8 209L7 195L6 158L0 120Z"/>' +
          [
            "M1 44Q14 37 26 47L22 61Q12 68 1 62Z",
            "M23 42Q40 34 41 60L29 56Z",
            "M30 58L41 62L43 83Q32 81 30 58",
            "M1 66L13 66L10 96L1 101Z",
            "M4 113L20 103Q28 127 16 152Q7 152 4 113",
            "M9 162L20 161Q25 175 14 192Z",
          ]
            .map(
              (p, i) =>
                '<path data-id="' +
                (back ? [6, 1, 2, 11, 7, 5][i] : i) +
                '" fill="' +
                (ids.includes(back ? [6, 1, 2, 11, 7, 5][i] : i)
                  ? "#ff4059"
                  : "#cbd1db") +
                '" d="' +
                p +
                '"/>',
            )
            .join("") +
          "</g>",
      )
      .join("") +
    "</svg></div>"
  );
}
function figure(i, t = 0.7) {
  if (i >= 6) return side(i, t);
  let y = 57 + (i === 4 ? 26 * t : i === 5 ? -10 * t : i === 3 ? 14 * t : 0),
    hip = i === 4 ? 106 + 24 * t : 106 - (i === 5 ? 10 * t : 0);
  let line = (pts, c = "#222733", w = 12) =>
    '<polyline points="' +
    pts +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" stroke-linecap="round" stroke-linejoin="round"/>';
  return (
    '<svg viewBox="0 0 220 190" aria-hidden=true><ellipse cx="110" cy="177" rx="58" ry="5" fill="#dce0e6"/>' +
    line("110," + y + " 110," + hip, "#282e39", 38) +
    '<circle cx="110" cy="' +
    (y - 26) +
    '" r="14" fill="#343b49"/>' +
    [-1, 1]
      .map((k) => {
        let pt = (x, h) => 110 + k * x + "," + h + " ",
          el = [
            [47 - 37 * t, y + 4],
            [22 + 34 * t, y + 31 * (1 - t)],
            [23, y + 31],
            [24, y + 30],
            [28, y + 23],
            [27, y + 28],
          ][i],
          hand = [
            [48 - 42 * t, y - 24],
            [25 + 64 * t, y + 60 * (1 - t)],
            [24 + 15 * Math.sin(Math.PI * t), y + 60 - 56 * t],
            [22, y + 58 - 21 * t],
            [8, y + 15],
            [28, y + 55],
          ][i],
          foot = i === 4 ? 34 : 17;
        return (
          line(
            pt(10, hip) +
              pt(i === 4 ? 22 + 20 * t : 15, (hip + 171) / 2) +
              pt(foot, 170 - (i === 5 ? 10 * t : 0)) +
              pt(foot + 9, 172),
            "#343b49",
            15,
          ) +
          line(pt(17, y) + pt(...el) + pt(...hand), "#596270", 10) +
          line(
            [
              pt(4, y) + pt(14, y),
              pt(17, y) + pt(20, y + 3),
              pt(20, y + 9) + pt(22, y + 20),
              pt(4, y + 14) + pt(4, y + 27),
              pt(12, hip + 5) + pt(21 + 15 * t, (hip + 171) / 2 - 4),
              pt(15, 146 - 5 * t) + pt(17, 158 - 5 * t),
            ][i],
            "#ed2642",
            9,
          )
        );
      })
      .join("") +
    "</svg>"
  );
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
    '</h2><button aria-label="Đóng" onclick="d.close()">✕</button></div></div>' +
    html;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  d.querySelector("button").focus({ preventScroll: true });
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
    if (e.clientY - y > 75) d.close();
  };
}

function demo(i, live = false) {
  index = i;
  let a = state.active;
  show(
    ex[i],
    `<div class=row><b class=dot>● ${names[i]}</b><small>${live ? "Hiệp " + a.queue.slice(0, a.count + 1).filter((x) => x === i).length + " / " + a.sets : "Bài " + (i + 1) + " / " + ex.length}</small></div><div class=demo></div><div class=row>${live ? "" : '<button aria-label="Trước" onclick="demo(index-1)" ' + (!i ? "disabled" : "") + ">←</button>"}<button id=pause onclick="play=!play;this.textContent=play?'Tạm dừng':'Phát mẫu'">${play ? "Tạm dừng" : "Phát mẫu"}</button>${live ? "" : '<button aria-label="Sau" onclick="demo(index+1)" ' + (i === ex.length - 1 ? "disabled" : "") + ">→</button>"}</div><p><small>Minh họa chuyển động · Vùng đỏ là nhóm cơ chính.</small></p>${live ? logger(i) : ""}`,
  );
  let el = $(".demo"),
    x,
    t = 0,
    last = 0;
  el.innerHTML = figure(i, 0);
  function frame(now) {
    if (!d.open || !el.isConnected) return;
    if (play && !document.hidden && now - last > 40) {
      t += Math.min(60, now - last);
      last = now;
      updatePose(el, i, (1 - Math.cos(t / 450)) / 2);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (!live) {
    el.onpointerdown = (e) => {
      x = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointerup = (e) => {
      if (Math.abs(e.clientX - x) > 45)
        demo(
          Math.max(0, Math.min(ex.length - 1, i + Math.sign(x - e.clientX))),
        );
    };
  }
}
function list(ids) {
  return ids
    .map(
      (i) =>
        `<button class=item onclick="demo(${i})">${figure(i)}<span>${ex[i]}<small>${names[i]}</small></span>›</button>`,
    )
    .join("");
}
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
restore(state);
for (let e of catalog.slice(6)) {
  names.push(e.muscle);
  ex.push(e.name);
}
let today = dateKey(),
  selected = today,
  back = false,
  range = 7;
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
if (!state.initial) {
  let j = weekday(dateKey());
  state.initial = {
    goal: "Duy trì",
    level: "Trung cấp",
    gear: "Không cần tạ",
    min: state.min,
    time: state.time,
    days: [j, (j + 2) % 7, (j + 4) % 7].sort(),
    avoid: [],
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
  `<label>${label}<select id="${id}">${items.map((x) => `<option ${v == x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const checks = (id, labels, values) =>
  labels
    .map(
      (name, i) =>
        `<label class=check><input type=checkbox name="${id}" value="${i}" ${values.includes(i) ? "checked" : ""}>${name}</label>`,
    )
    .join("");
const checked = (id) =>
  Array.from(d.querySelectorAll("[name=" + id + "]:checked"), (e) => +e.value);
const val = (id) => $("#" + id).value;
const n = (id) => (val(id) === "" ? null : +val(id));
function form(title, body, fn, cta = "Lưu") {
  show(
    title,
    "<form>" + body + '<button class="wide red">' + cta + "</button></form>",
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
const dow = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
function config() {
  let p = profile();
  if (state.active)
    return show(
      "Đang có buổi tập",
      "Kết thúc buổi hiện tại trước khi đổi lịch." +
        btn("Tiếp tục", "start()", "wide red"),
    );
  form(
    "Kế hoạch cá nhân",
    sel(
      "goal",
      "Mục tiêu",
      ["Duy trì", "Tăng cơ", "Giảm mỡ", "Sức mạnh", "Thể lực"],
      p.goal,
    ) +
      '<div class=flex><label>Giờ tập<input type=time required id=at value="' +
      p.time +
      '"></label>' +
      num("mins", "Phút · 10–90", p.min, 10, 90, 1, true) +
      "</div><div class=chips>" +
      [15, 30, 45, 60]
        .map((t) => btn(t + " phút", "$('#mins').value=" + t))
        .join("") +
      "</div><h2>Ngày tập</h2><div class=grid>" +
      checks("days", dow, p.days) +
      "</div>" +
      sel(
        "level",
        "Kinh nghiệm",
        ["Mới tập", "Trung cấp", "Nâng cao"],
        p.level,
      ) +
      sel("gear", "Thiết bị", ["Không cần tạ", "Tạ đơn"], p.gear) +
      num("rest", "Nghỉ (giây) · trống để theo bài", p.rest, 15, 300, 1) +
      "<details><summary>Bài cần tránh</summary>" +
      checks("avoid", ex, p.avoid) +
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
      "</details><small>Thông tin lưu trên trình duyệt này. Mỗi lần xác nhận sẽ tạo phiên bản mới.</small>",
    () => {
      let next = {
        goal: val("goal"),
        level: val("level"),
        gear: val("gear"),
        time: val("at"),
        min: n("mins"),
        rest: n("rest"),
        days: checked("days"),
        avoid: checked("avoid"),
        id: uid(),
        key: dateKey(),
      };
      for (let k of ["kcal", "protein", "carbs", "fat", "water", "steps"])
        next[k] = n(k);
      if (!next.days.length || next.days.length > 6)
        return alert("Chọn từ 1 tới 6 ngày.");
      let preview = next.days
        .map((j) => {
          let r = routine(next, dateKey(j - weekday(dateKey())), state.logs);
          return (
            "<p><b>" +
            dow[j] +
            " · " +
            r.kind +
            " · " +
            r.queue.length +
            " hiệp</b><br><small>" +
            (r.ids.map((i) => ex[i]).join(" · ") || "Chưa có bài phù hợp") +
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
}
function side(i, t) {
  let plank = i === 10,
    squat = i === 9,
    row = i === 6,
    w = i === 8,
    hinge = i === 7;
  let hip = plank
    ? [103, 112]
    : [95 - (squat ? 22 * t : hinge ? 15 * t : 0), 99 + (squat ? 41 * t : 0)];
  let angle = row ? 1 : hinge ? t : plank ? 1.75 : squat ? 0.4 * t : 0;
  let shoulder = [hip[0] + 52 * Math.sin(angle), hip[1] - 52 * Math.cos(angle)],
    [x, y] = shoulder;
  let path = (a, c, width) =>
    '<polyline points="' +
    a.map((p) => p.join(",")).join(" ") +
    '" stroke="' +
    c +
    '" stroke-width="' +
    width +
    '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  let foot = plank ? [30, 167] : [100, 167],
    knee = plank
      ? [65, 140]
      : [108 + (squat ? 19 * t : 0), 134 + (squat ? 5 * t : 0)],
    hand = row
      ? [x - 30 * t, y + 57 - 23 * t]
      : plank
        ? [182, 167]
        : w
          ? [x + 25 - 36 * t, y - 16 * t]
          : [x + 21, y + 20];
  return (
    '<svg viewBox="0 0 220 190" aria-hidden=true>' +
    path(
      [
        [20, 176],
        [200, 176],
      ],
      "#c8cbd4",
      3,
    ) +
    path([foot, knee, hip, shoulder], "#303845", 19) +
    path(
      [shoulder, [x + 22 * Math.sin(angle), y - 22 * Math.cos(angle)]],
      "#303845",
      17,
    ) +
    path(
      [hip, i === 11 ? [100 - 50 * t, 167 - 21 * t] : knee],
      i === 7 || i === 9 || i === 11 ? "#de2036" : "#535b67",
      11,
    ) +
    path(
      [
        shoulder,
        row
          ? [x - 38 * t, y + 28 - 22 * t]
          : plank
            ? [154, 167]
            : [x + 9, y + 25],
        hand,
      ],
      "#535b67",
      11,
    ) +
    path([shoulder, hip], row || w || plank ? "#de2036" : "#303845", 10) +
    (squat || row
      ? path(
          [
            [hand[0] - 10, hand[1]],
            [hand[0] + 10, hand[1]],
          ],
          "#191c24",
          12,
        )
      : "") +
    "</svg>"
  );
}
function logger(i) {
  let a = state.active,
    e = catalog[i],
    last = [...state.logs.flatMap((x) => x.results || []), ...a.results]
      .reverse()
      .find((r) => r.i === i);
  return (
    "<div class=flex>" +
    (e.weight
      ? num("kg", "Tạ tổng (kg)", last?.kg, 0.1, 600, "any", true)
      : "") +
    num(
      "reps",
      i === 10 ? "Giây" : "Số lần",
      last?.reps || (i === 10 ? 30 : 10),
      1,
      3600,
      1,
      true,
    ) +
    num("rir", "RIR", null, 0, 10, 1) +
    "</div>" +
    num("breaks", "Nghỉ (giây)", a.rests[i] || 45, 15, 300, 1, true) +
    (last
      ? "<small>Gần nhất · " +
        (last.kg ? last.kg + " kg × " : "") +
        last.reps +
        (i === 10 ? " giây" : " lần") +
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
    let p = profile(),
      r = planned(p, key);
    if (!r.ids.length) return config();
    state.active = a = {
      ...r,
      id: uid(),
      dailyPlanId: key,
      planId: p.id,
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
  let i = a.queue[a.count];
  a.sets = a.queue.filter((x) => x === i).length;
  demo(i, true);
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
  let i = a.queue[count];
  a.duration = a.rests[i] = n("breaks");
  a.results.push({
    id: a.id + "-" + count,
    i,
    kg: $("#kg") ? n("kg") : null,
    reps: n("reps"),
    rir: n("rir"),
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
  state.active = null;
  refresh();
  go(0);
}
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
  return (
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
            .map(
              (r) =>
                "<p>" +
                ex[r.i] +
                " · " +
                (r.kg ? r.kg + " kg × " : "") +
                r.reps +
                (r.i === 10 ? " giây" : " lần") +
                (r.rir != null ? " · RIR " + r.rir : "") +
                "</p>",
            )
            .join("") +
          btn("Xóa buổi", "removeRow('logs'," + i + ")") +
          "</details>",
      )
      .reverse()
      .join("")
  );
}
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
function hero() {
  let p = profile(),
    a = state.active,
    k = a?.key || selected,
    r = a || planned(p, k),
    done = !a && daily(k),
    now = k === today;
  return (
    "<section class=hero><div class=row><div><div class=tag>" +
    (done
      ? "✓ ĐÃ HOÀN THÀNH"
      : a
        ? "ĐÃ GHI " + a.count + " / " + a.queue.length + " HIỆP"
        : now
          ? "KẾ HOẠCH HÔM NAY"
          : "LỊCH " + short(k)) +
    "</div><h1>" +
    (done ? done.kind : r.kind) +
    "</h1><small>" +
    (done
      ? done.count + " hiệp"
      : r.ids.length
        ? r.ids.length +
          " bài · " +
          r.queue.length +
          " hiệp" +
          (r.seconds ? " · khoảng " + Math.ceil(r.seconds / 60) + "′" : "")
        : "Chưa xếp bài") +
    '</small><div style="margin-top:10px">' +
    btn(p.time + " · Tối đa " + p.min + "′", "config()") +
    "</div></div>" +
    muscleArt(done ? done.ids : r.ids) +
    "</div>" +
    (a
      ? btn("Tiếp tục tập luyện", "start()", "wide red")
      : !now
        ? btn("Về hôm nay", "selected=today;render()", "wide red")
        : done
          ? btn("Xem kết quả", "go(3)", "wide red") +
            btn("Tập bổ sung", "start(true)", "wide")
          : r.ids.length
            ? btn("Bắt đầu tập luyện　→", "start()", "wide red")
            : btn("Chỉnh lịch", "config()", "wide red")) +
    "</section>"
  );
}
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
      ruleVersion: "1.7",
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
    p = profile();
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
    calendar() +
    hero() +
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
    "</div>" +
    advice()
  );
}
function training() {
  let r = state.active || planned(profile(), selected),
    ids = back ? [6, 7, 11, 5] : [0, 1, 2, 3, 4, 5];
  return (
    calendar() +
    hero() +
    "<details open><summary>Danh sách buổi tập</summary>" +
    list(r.ids) +
    (!state.active && !daily(selected)
      ? r.ids
          .map((i) =>
            optionsFor(i, r).length
              ? btn("Đổi · " + ex[i], "swap(" + i + ")", "wide")
              : "",
          )
          .join("")
      : "") +
    "</details><section><h2>Thư viện động tác</h2><div class=flex>" +
    ["Mặt trước", "Mặt sau"]
      .map((s, i) =>
        btn(s, "back=" + !!i + ";filter=-1;render()", back === !!i ? "on" : ""),
      )
      .join("") +
    "</div><div id=atlas>" +
    (back
      ? rear(filter < 0 ? ids : [filter])
      : body(filter < 0 ? ids : [filter])) +
    "</div><div class=chips>" +
    [-1, ...ids]
      .map((i) =>
        btn(
          i < 0 ? "Tất cả" : names[i],
          "filter=" + i + ";render()",
          filter === i ? "on" : "",
        ),
      )
      .join("") +
    "</div>" +
    list(
      catalog
        .filter((e) => filter < 0 || e.muscle === names[filter])
        .map((e) => e.id),
    ) +
    "</section>"
  );
}
function coachPage() {
  return (
    advice() +
    "<section><h2>" +
    profile().goal +
    "</h2><small>Gợi ý theo quy tắc trên thiết bị · " +
    state.plans.length +
    " phiên bản đã lưu</small>" +
    btn("Chỉnh mục tiêu và lịch", "config()", "wide red") +
    btn(
      state.flags[today] ? "Đã báo mệt · Hoàn tác" : "Hôm nay tôi thấy mệt",
      "state.flags[today]=!state.flags[today];save();render()",
      "wide",
    ) +
    state.plans
      .map(
        (p) =>
          "<p>" + short(p.key) + " · " + p.goal + " · " + p.min + " phút</p>",
      )
      .reverse()
      .join("") +
    "</section>"
  );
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
      let i = e.target.dataset.id;
      if (i != null) {
        filter = +i;
        render();
      }
    };
}
reduce.onchange = () => {
  play = !reduce.matches;
  if ($("#pause")) $("#pause").textContent = play ? "Tạm dừng" : "Phát mẫu";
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
function muscleArt(ids) {
  let a = ids.map((i) => ({ 9: 4, 10: 3, 8: 6 })[i] ?? i);
  return a.filter((i) => [6, 7, 11].includes(i)).length > 2 ? rear(a) : body(a);
}
function rear(ids) {
  let parts = [
    [6, "M1 40L28 46L18 77L2 91Z"],
    [11, "M1 98Q21 85 23 111Q17 125 1 116Z"],
    [7, "M4 121L23 117L16 156L8 153Z"],
    [5, "M9 163L18 162Q25 171 14 193Z"],
  ];
  return (
    '<div class=map><svg viewBox="0 0 128 214" role=img aria-label="Mặt sau"><ellipse cx="64" cy="17" rx="12" ry="15" fill="#afb6c3"/>' +
    [1, -1]
      .map(
        (k) =>
          '<g transform="translate(64 0) scale(' +
          k +
          ' 1)" stroke="#363946" stroke-width="1.2"><path fill="#bdc5d2" d="M0 26L9 26L11 35Q40 37 41 56L58 115L50 123L26 66L19 94L25 113L21 156L23 174L18 198L21 208L7 208L6 154L0 116Z"/>' +
          parts
            .map(
              ([id, path]) =>
                '<path data-id="' +
                id +
                '" d="' +
                path +
                '" fill="' +
                (ids.includes(id) ? "#ff4059" : "#d0d6df") +
                '"/>',
            )
            .join("") +
          "</g>",
      )
      .join("") +
    "</svg></div>"
  );
}
function updatePose(el, i, t) {
  let coords = figure(i, t).matchAll(/(?:points|cy)="([^"]+)"/g);
  for (let node of el.querySelectorAll("[points],[cy]"))
    node.setAttribute(
      node.hasAttribute("points") ? "points" : "cy",
      coords.next().value[1],
    );
}
function optionsFor(i, r) {
  return catalog.filter(
    (e) =>
      e.muscle === names[i] &&
      !r.ids.includes(e.id) &&
      (!e.weight || profile().gear === "Tạ đơn") &&
      !profile().avoid.includes(e.id) &&
      r.seconds + (e.seconds - catalog[i].seconds) * r.counts[i] <=
        profile().min * 60,
  );
}
function planned(p, k) {
  let r = routine(p, k, state.logs),
    change = state.change?.[k];
  if (change && change.plan === p.id)
    for (let [from, to] of change.pairs) {
      if (
        !r.ids.includes(from) ||
        !optionsFor(from, r).some((e) => e.id === to)
      )
        continue;
      r.ids = r.ids.map((i) => (i === from ? to : i));
      r.queue = r.queue.map((i) => (i === from ? to : i));
      r.counts[to] = r.counts[from];
      r.rests[to] = r.rests[from];
      r.seconds += (catalog[to].seconds - catalog[from].seconds) * r.counts[to];
    }
  return r;
}
function swap(i) {
  let e = optionsFor(i, planned(profile(), selected))[0];
  if (
    e &&
    confirm("Đổi sang " + e.name + " cho ngày " + short(selected) + "?")
  ) {
    state.change ??= {};
    if (!state.change[selected] || state.change[selected].plan !== profile().id)
      state.change[selected] = { plan: profile().id, pairs: [] };
    state.change[selected].pairs.push([i, e.id]);
    refresh();
  }
}
