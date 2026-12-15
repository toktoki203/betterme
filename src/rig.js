/* BetterMe Rig v1 — flat 2D vector athlete driven by a skeletal rig.
 * Angles are absolute degrees: 0 = pointing down, 90 = facing direction (+x), 180 = up.
 * Each exercise = keyframe poses A (0 s) -> B (1.5 s), hold to 2 s, back to A at 4 s (seamless loop).
 * Limbs can be FK (angles) or IK (world target for wrist / ankle + bend sign).
 * Works in the browser (window.RIG) and in Node (module.exports). No dependencies. */
(function (root) {
  const G = 440, CX = 200, W = 400, H = 500, DUR = 4;
  const L = { torso: 92, ua: 52, fa: 48, th: 76, sh: 72, foot: 22, neck: 29 };
  const C = {
    bg: "#eceef1", floor: "#e1e4e9", shadow: "#c9ced6", skin: "#e9b590", skinD: "#cf9673",
    top: "#2f323a", topD: "#24262d", shorts: "#de2036", shortsD: "#b5172b", leg: "#4b4f59",
    legD: "#3a3d45", shoe: "#fafafa", shoeD: "#e4e6ea", sole: "#b9bec8", hair: "#2a201b",
    metal: "#9aa1ad", metalD: "#6f7682", pad: "#383d47", padL: "#4a505c", plate: "#2c3038",
    cable: "#5d636e", band: "#e8606f", wood: "#c7ccd4",
  };
  const rad = (a) => (a * Math.PI) / 180;
  const vec = (a, s = 1) => [s * Math.sin(rad(a)), Math.cos(rad(a))];
  const ang = (dx, dy, s = 1) => (Math.atan2(s * dx, dy) * 180) / Math.PI;
  const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const len = (v) => Math.hypot(v[0], v[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const f1 = (n) => Math.round(n * 10) / 10;
  const P = (p) => f1(p[0]) + " " + f1(p[1]);
  const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));

  /* ---------- solver ---------- */
  function ik(base, target, l1, l2, bend, s) {
    let d = sub(target, base), dist = len(d);
    dist = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(l1 + l2 - 0.01, dist));
    let th = ang(d[0], d[1], s),
      a = (Math.acos((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)) * 180) / Math.PI;
    let a1 = th + bend * a, mid = add(base, vec(a1, s), l1);
    let a2 = ang(target[0] - mid[0], target[1] - mid[1], s);
    return [a1, a2];
  }
  function limbs(pose, j, front) {
    const sN = front ? 1 : 1, sF = front ? -1 : 1;
    for (let [side, s] of [["N", sN], ["F", sF]]) {
      let sc = pose["arm" + side + "Scale"] ?? pose.armScale ?? 1;
      let rel = pose.armRel ? pose.torso - 180 : 0;
      let hik = pose["ikHand" + side];
      let ua, fa;
      if (hik) [ua, fa] = ik(j["sho" + side], hik.to, L.ua * sc, L.fa * sc, hik.bend ?? -1, s);
      else { ua = (pose["ua" + side] ?? 5) + rel; fa = (pose["fa" + side] ?? 8) + rel; }
      j["elb" + side] = add(j["sho" + side], vec(ua, s), L.ua * sc);
      j["wri" + side] = add(j["elb" + side], vec(fa, s), L.fa * sc);
      j["fa" + side] = fa; j["ua" + side] = ua;
      let lsc = pose["leg" + side + "Scale"] ?? 1;
      let fik = pose["ikFoot" + side];
      let th, sh;
      if (fik) [th, sh] = ik(j["hip" + side], fik.to, L.th * lsc, L.sh * lsc, fik.bend ?? 1, s);
      else { th = pose["th" + side] ?? 0; sh = pose["sh" + side] ?? 0; }
      j["kne" + side] = add(j["hip" + side], vec(th, s), L.th * lsc);
      j["ank" + side] = add(j["kne" + side], vec(sh, s), L.sh * lsc);
      let ft = pose["ft" + side] ?? (front ? 0 : 90);
      j["ft" + side] = ft; j["th" + side] = th; j["sh" + side] = sh;
      j["toe" + side] = add(j["ank" + side], vec(ft, s), front ? 8 : L.foot);
    }
  }
  function solve(pose, front) {
    let j = { torso: pose.torso ?? 180 };
    const build = (r) => {
      j.hip = r;
      let up = vec(j.torso), perp = vec(j.torso - 90);
      j.sho = add(r, up, L.torso);
      j.perp = perp; j.up = up;
      if (front) {
        j.hipN = add(r, perp, 11); j.hipF = add(r, perp, -11);
        j.shoN = add(add(r, up, L.torso - 8), perp, 24);
        j.shoF = add(add(r, up, L.torso - 8), perp, -24);
      } else {
        j.hipN = j.hipF = r;
        j.shoN = j.shoF = add(r, up, L.torso - 7);
      }
      j.head = add(j.sho, vec(j.torso + (pose.neck || 0)), L.neck);
      j.neckA = j.torso + (pose.neck || 0);
      limbs(pose, j, front);
    };
    if (pose.anchor) {
      let saved = {};
      for (let k of ["ikHandN", "ikHandF", "ikFootN", "ikFootF"]) { saved[k] = pose[k]; }
      build([0, 0]);
      let off = sub(pose.anchor.at, j[pose.anchor.j]);
      build(off);
    } else build(pose.root || [CX, G - 155]);
    return j;
  }

  /* ---------- interpolation ---------- */
  function resolve(p, ctx) {
    let o = { ...p };
    for (let k of ["ikHandN", "ikHandF", "ikFootN", "ikFootF"])
      if (p[k] && typeof p[k].to === "function") o[k] = { ...p[k], to: p[k].to(ctx) };
    return o;
  }
  function mix(a, b, t) {
    let o = {};
    for (let k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      let x = a[k] ?? b[k], y = b[k] ?? a[k];
      if (typeof x === "number") o[k] = lerp(x, y, t);
      else if (Array.isArray(x)) o[k] = x.map((v, i) => lerp(v, y[i], t));
      else if (x && x.to) o[k] = { ...x, to: x.to.map((v, i) => lerp(v, y.to[i], t)) };
      else if (x && x.at) o[k] = { ...x, at: x.at.map((v, i) => lerp(v, y.at[i], t)) };
      else o[k] = t < 0.5 ? x : y;
    }
    return o;
  }
  const cache = {};
  function keyposes(id) {
    if (cache[id]) return cache[id];
    let s = SPECS[id] || SPECS._default, front = s.camera === "front" || s.camera === "rear";
    let A0 = { ...(s.base || {}), ...s.A }, B0 = { ...A0, ...s.B };
    let jA = solve(A0, front), jB = solve(B0, front);
    let ctx = { A: jA, B: jB };
    let A = resolve(A0, ctx), B = resolve(B0, ctx);
    ctx.A = solve(A, front); ctx.B = solve(B, front);
    return (cache[id] = { s, A, B, ctx, front });
  }
  function poseAt(id, t) {
    let { s, A, B, ctx, front } = keyposes(id);
    t = ((t % DUR) + DUR) % DUR;
    let p;
    if (s.custom) p = s.custom(t, ctx);
    else if (t < 1.5) p = mix(A, B, ease(t / 1.5));
    else if (t < 2) { p = { ...B }; p.curve = (B.curve || 0) + 0.8 * Math.sin(((t - 1.5) / 0.5) * Math.PI); }
    else p = mix(A, B, 1 - ease((t - 2) / 2));
    return { s, p, j: solve(p, front), ctx, front };
  }

  /* ---------- shape helpers ---------- */
  function limb(a, b, ra, rb, fill, bulge = 0, bulge2 = null) {
    let d = sub(b, a), l = len(d) || 1, n = [-d[1] / l, d[0] / l];
    let bA = bulge, bB = bulge2 == null ? bulge : bulge2;
    let m = add(a, d, 0.38);
    let r1 = lerp(ra, rb, 0.38);
    let p1 = add(a, n, ra), p2 = add(b, n, rb), p3 = add(b, n, -rb), p4 = add(a, n, -ra);
    let c1 = add(m, n, r1 + bA), c2 = add(m, n, -(r1 + bB));
    return `<path fill="${fill}" d="M${P(p1)}Q${P(c1)} ${P(p2)}A${f1(rb)} ${f1(rb)} 0 0 0 ${P(p3)}Q${P(c2)} ${P(p4)}A${f1(ra)} ${f1(ra)} 0 0 0 ${P(p1)}Z"/>`;
  }
  const circle = (c, r, fill, extra = "") => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${fill}" ${extra}/>`;
  const ellipse = (c, rx, ry, fill, rot = 0) =>
    `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" transform="rotate(${f1(rot)} ${f1(c[0])} ${f1(c[1])})"/>`;
  const line = (a, b, stroke, w, cap = "round") =>
    `<path d="M${P(a)}L${P(b)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="${cap}" fill="none"/>`;
  const poly = (pts, fill) => `<path fill="${fill}" d="M${pts.map(P).join("L")}Z"/>`;
  const rect = (x, y, w, h, fill, r = 4) =>
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}"/>`;
  function smooth(pts, fill) {
    let n = pts.length, d = "M" + P(pts[0]);
    for (let i = 0; i < n; i++) {
      let p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      let c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      let c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += "C" + P(c1) + " " + P(c2) + " " + P(p2);
    }
    return `<path fill="${fill}" d="${d}Z"/>`;
  }

  /* ---------- body parts ---------- */
  function arm(j, side, far, front) {
    let sho = j["sho" + side], elb = j["elb" + side], wri = j["wri" + side];
    let skin = far ? C.skinD : C.skin, top = far ? C.topD : C.top;
    let dir = sub(wri, elb), l = len(dir) || 1, u = [dir[0] / l, dir[1] / l];
    let hand = add(wri, u, 7);
    let o = limb(sho, elb, 10.5, 7.4, skin, 2, 1.4) + limb(elb, wri, 7.6, 5.2, skin, 1.6, 0.6);
    let sl = add(sho, sub(elb, sho), 0.42);
    o += limb(add(sho, sub(sho, elb), 0.05), sl, 12, 10.2, top, 0.5);
    o += limb(wri, hand, 5.6, 5.4, skin);
    o += circle(add(hand, [u[1] * (front ? 0 : 1), -u[0] * (front ? 0 : 1)], 3), 3.2, skin);
    return o;
  }
  function leg(j, side, far, front) {
    let hip = j["hip" + side], kne = j["kne" + side], ank = j["ank" + side], ft = j["ft" + side];
    let col = far ? C.legD : C.leg, sh = far ? C.shortsD : C.shorts;
    let o = limb(hip, kne, front ? 13 : 14.5, 9.5, col, 2) + limb(kne, ank, 9.5, 6, col, 2.6, 0.8);
    o += limb(hip, add(hip, sub(kne, hip), 0.45), front ? 14.5 : 16, front ? 12.5 : 13.6, sh, 0.6);
    o += circle(kne, 9.6, col);
    o += shoe(ank, ft, front, far, j.sideS?.[side]);
    return o;
  }
  function shoe(ank, ft, front, far, s = 1) {
    let fill = far ? C.shoeD : C.shoe;
    if (front) {
      let c = add(ank, [0, 7]);
      return ellipse(c, 9, 7, fill) + rect(c[0] - 9, c[1] + 3, 18, 4, C.sole, 2);
    }
    let u = vec(ft), v = vec(ft - 90);
    let pt = (a, b) => add(add(ank, u, a), v, b);
    return (
      smooth([pt(-9, -4), pt(-10, 6), pt(6, 8), pt(24, 8), pt(27, 3), pt(20, -2), pt(6, -7), pt(-4, -8)], fill) +
      poly([pt(-10, 5), pt(25, 5.5), pt(26, 8.5), pt(-9, 9)], C.sole)
    );
  }
  function torsoSide(j, curve = 0) {
    let up = j.up, f = j.perp, hip = j.hip, Lt = L.torso;
    let pt = (u, v) => add(add(hip, up, u), f, v + curve * Math.sin((Math.PI * Math.max(0, Math.min(Lt, u))) / Lt) * (v < 0 ? -1 : 0.35));
    let body = smooth([pt(-4, -15), pt(30, -13.5), pt(66, -18), pt(Lt + 2, -12.5), pt(Lt + 4, 6), pt(78, 20), pt(52, 15), pt(22, 15), pt(-4, 14)], C.top);
    let shorts = smooth([pt(-12, -16), pt(10, -15.5), pt(16, 0), pt(10, 15.5), pt(-12, 15)], C.shorts);
    let band = line(pt(14, -15), pt(14, 14.5), C.shortsD, 2.4);
    return { body, shorts: shorts + band };
  }
  function torsoFront(j, rearView) {
    let up = j.up, f = j.perp, hip = j.hip;
    let pt = (u, v) => add(add(hip, up, u), f, v);
    let body = smooth([pt(-2, -19), pt(30, -17), pt(62, -22), pt(86, -28), pt(93, -18), pt(95, 0), pt(93, 18), pt(86, 28), pt(62, 22), pt(30, 17), pt(-2, 19)], C.top);
    let neck = limb(pt(90, 0), pt(100, 0), 7, 7, rearView ? C.skinD : C.skin);
    let shorts = smooth([pt(-16, -21), pt(14, -20), pt(16, 0), pt(14, 20), pt(-16, 21), pt(-24, 0)], C.shorts);
    return { body: neck + body, shorts: shorts + line(pt(13, -19), pt(13, 19), C.shortsD, 2.4) };
  }
  function headSide(j) {
    let c = j.head, up = vec(j.neckA), f = vec(j.neckA - 90);
    let pt = (u, v) => add(add(c, up, u), f, v);
    let o = limb(j.sho, add(j.sho, up, 14), 7, 6.5, C.skin);
    o += circle(c, 17, C.skin);
    o += poly([pt(-1, 15), pt(-5, 20.5), pt(-8, 15.5)], C.skin);
    o += smooth([pt(9, 13), pt(17, 4), pt(18, -8), pt(10, -17), pt(-4, -18), pt(-12, -14), pt(-8, -9), pt(6, -6), pt(10, 6)], C.hair);
    o += ellipse(pt(0, -3), 3.6, 4.8, C.skinD, -j.neckA);
    o += circle(pt(4, 8.5), 1.8, "#2b2420");
    o += line(pt(8, 6), pt(9, 11), C.hair, 1.8);
    return o;
  }
  function headFront(j, rearView) {
    let c = j.head, up = vec(j.neckA), f = vec(j.neckA - 90);
    let pt = (u, v) => add(add(c, up, u), f, v);
    let o = ellipse(pt(-1, 16.5), 3.5, 5, C.skinD, 0) + ellipse(pt(-1, -16.5), 3.5, 5, C.skinD, 0);
    o += ellipse(c, 16, 18, rearView ? C.skinD : C.skin, 0);
    if (rearView) o += smooth([pt(17, 0), pt(14, 13), pt(-2, 16.5), pt(-12, 12), pt(-12, -12), pt(-2, -16.5), pt(14, -13)], C.hair);
    else {
      o += smooth([pt(18, 0), pt(15, 14), pt(6, 16.5), pt(8, 8), pt(10, 0), pt(8, -8), pt(6, -16.5), pt(15, -14)], C.hair);
      o += circle(pt(1, 6), 1.8, "#2b2420") + circle(pt(1, -6), 1.8, "#2b2420");
      o += line(pt(-8, -3), pt(-8, 3), C.skinD, 1.6);
    }
    return o;
  }

  /* ---------- equipment ---------- */
  const EQ = {
    db(p, a = 0, far = false) {
      let u = vec(a + 90), c = far ? "#3a3f48" : C.plate;
      return line(add(p, u, -13), add(p, u, 13), C.metalD, 4.5) +
        limb(add(p, u, -16), add(p, u, -10), 9, 9, c) + limb(add(p, u, 10), add(p, u, 16), 9, 9, c);
    },
    dbEnd(p, far) { return circle(p, 10.5, far ? "#3a3f48" : C.plate) + circle(p, 4, C.metalD); },
    bench(x1, x2, top, h = 12) {
      return rect(x1, top, x2 - x1, h, C.pad, 5) + rect(x1 + 10, top + h, 7, G - top - h, C.metalD, 2) +
        rect(x2 - 17, top + h, 7, G - top - h, C.metalD, 2) + rect(x1 + 4, G - 5, x2 - x1 - 8, 5, C.metalD, 2);
    },
    pad(a, b, r = 9, fill = C.pad) { return limb(a, b, r, r, fill); },
    post(x, top, w = 9) { return rect(x - w / 2, top, w, G - top, C.metal, 3) + rect(x - 16, G - 6, 32, 6, C.metalD, 2); },
    bar(p, r = 5) { return circle(p, r + 1.5, C.metalD) + circle(p, r - 1, C.metal); },
    stack(x, top, h = 120) {
      return rect(x - 22, top, 44, h, C.metalD, 4) + Array.from({ length: 8 }, (_, i) =>
        rect(x - 17, top + h - 14 - i * 11, 34, 9, i < 3 ? C.plate : "#454a54", 2)).join("") +
        rect(x - 3, top - 4, 6, h, C.metal, 2);
    },
    tower(x, top = 70) { return rect(x - 13, top, 26, G - top, C.metal, 4) + rect(x - 30, G - 8, 60, 8, C.metalD, 3); },
    pulley(p) { return circle(p, 8, C.metalD) + circle(p, 3.5, C.metal); },
    cable(a, b) { return line(a, b, C.cable, 2.2); },
    band(a, b) { return line(a, b, C.band, 4.2); },
    wall(x) { return rect(x, 40, W - x + 20, G - 40, "#d7dbe2", 0) + rect(x, 40, 6, G - 40, "#c6cbd4", 0); },
    handle(p, a = 90) { let u = vec(a); return line(add(p, u, -9), add(p, u, 9), C.metalD, 6); },
  };

  /* ---------- scene ---------- */
  function scene(id, t, opts = {}) {
    let { s, p, j, ctx, front } = poseAt(id, t);
    let rearView = s.camera === "rear";
    let ex = { j, p, ctx, t, EQ, C, G, CX, W, H, add, vec, sub, line, rect, circle, poly, limb };
    let back = s.back ? s.back(ex) : "", mid = s.mid ? s.mid(ex) : "", fr = s.front ? s.front(ex) : "";
    let handN = s.handN ? s.handN(ex) : "", handF = s.handF ? s.handF(ex) : "";
    let xs = [j.hip[0], j.sho[0], j.ankN[0], j.ankF[0], j.head[0]];
    let cx = xs.reduce((a, b) => a + b, 0) / xs.length;
    let minX = Math.min(...xs) - 30, maxX = Math.max(...xs) + 30;
    let o = rect(-50, -50, W + 100, H + 100, C.bg, 0) + rect(-50, G, W + 100, H - G + 50, C.floor, 0);
    o += back;
    o += ellipse([cx, G + 4], Math.max(60, (maxX - minX) / 2), 9, C.shadow, 0);
    if (front) {
      let T = torsoFront(j, rearView);
      if (rearView) {
        o += mid + leg(j, "N", false, true) + leg(j, "F", false, true) + T.shorts + T.body + headFront(j, true) +
          arm(j, "N", false, true) + handN + arm(j, "F", false, true) + handF;
      } else {
        o += mid + headFront(j, false) + leg(j, "N", false, true) + leg(j, "F", false, true) + T.body + T.shorts +
          arm(j, "N", false, true) + handN + arm(j, "F", false, true) + handF;
      }
    } else {
      let T = torsoSide(j, p.curve || 0);
      let dep = (str) => `<g transform="translate(-5 -2)">${str}</g>`;
      o += dep(handF) + dep(arm(j, "F", true)) + dep(leg(j, "F", true)) + mid + headSide(j) + T.body + T.shorts +
        leg(j, "N", false) + (s.preHandN ? s.preHandN(ex) : "") + arm(j, "N", false) + handN;
    }
    o += fr;
    let tf = opts.mirror ? ` transform="translate(${W} 0) scale(-1 1)"` : "";
    return `<g${tf}>${o}</g>`;
  }
  function render(id, t = 0, opts = {}) {
    let w = opts.width ? ` width="${opts.width}" height="${opts.height || (opts.width * 5) / 4}"` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${w} role="img" aria-label="${opts.label || "Minh họa động tác"}" preserveAspectRatio="xMidYMid meet">${scene(id, t, opts)}</svg>`;
  }

  /* ---------- exercise specs ---------- */
  const STAND = { torso: 180, thN: 0, shN: 0, thF: 0, shF: 0, ftN: 90, ftF: 90, anchor: { j: "ankN", at: [CX, G - 9] } };
  const dbs = (a = 0) => ({ handN: (e) => EQ.db(e.j.wriN, a), handF: (e) => EQ.db(e.j.wriF, a, true) });
  const dbEnds = { handN: (e) => EQ.dbEnd(e.j.wriN), handF: (e) => EQ.dbEnd(e.j.wriF, true) };
  const seatAt = (x, top, w = 70) => EQ.bench(x, x + w, top, 14);
  const hipY = (k) => (e) => e.ctx[k].hip[1];
  const SPECS = {
    _default: { camera: "side", A: { ...STAND, uaN: 5, faN: 8, uaF: -5, faF: 5 }, B: { torso: 179, uaN: 8, uaF: -2 } },
    squat: {
      camera: "side",
      A: { ...STAND, uaN: 12, faN: 18, uaF: 8, faF: 14 },
      B: { thN: 82, shN: -32, thF: 82, shF: -32, torso: 146, uaN: 92, faN: 92, uaF: 88, faF: 90 },
    },
    chair_squat: {
      camera: "side",
      back: (e) => { let y = e.ctx.B.hip[1] + 16, x = e.ctx.B.hip[0]; return EQ.bench(x - 46, x + 18, y, 12) + rect(x - 48, y - 62, 10, 62, C.pad, 4); },
      A: { ...STAND, uaN: 10, faN: 15, uaF: 6, faF: 12 },
      B: { thN: 76, shN: -22, thF: 76, shF: -22, torso: 145, uaN: 90, faN: 90, uaF: 86, faF: 88 },
    },
    goblet: {
      camera: "side",
      ...{ handN: (e) => EQ.db(add(e.j.wriN, [4, -3]), e.p.torso - 180) },
      A: { ...STAND, armRel: true, uaN: 18, faN: 158, uaF: 14, faF: 160 },
      B: { thN: 84, shN: -33, thF: 84, shF: -33, torso: 152 },
    },
    leg_press: {
      camera: "side",
      back: (e) => { let h = e.ctx.A.hip; return poly([[h[0] - 70, h[1] - 70], [h[0] - 40, h[1] - 92], [h[0] + 12, h[1] + 8], [h[0] - 14, h[1] + 22]], C.pad) + rect(h[0] - 50, h[1] + 16, 110, 12, C.pad, 5) + rect(h[0] - 30, h[1] + 28, 12, G - h[1] - 28, C.metalD, 3) + line([h[0] + 40, G - 4], [h[0] + 210, G - 160], C.metal, 10) + rect(h[0] - 60, G - 6, 280, 6, C.metalD, 2); },
      front: (e) => { let a = e.j.ankN, u = vec(135), n = vec(45); return limb(add(add(a, u, 4), n, -38), add(add(a, u, 4), n, 46), 7, 7, C.metalD) + limb(add(a, u, 13), add(a, u, 30), 4, 4, C.metal); },
      A: { root: [140, G - 105], torso: 222, neck: -12, ikFootN: { to: (c) => add(c.A.hip, [140, -102]), bend: -1 }, ikFootF: { to: (c) => add(c.A.hip, [140, -102]), bend: -1 }, ftN: 155, ftF: 155, uaN: 20, faN: 70, uaF: 20, faF: 70 },
      B: { ikFootN: { to: (c) => add(c.A.hip, [72, -98]), bend: -1 }, ikFootF: { to: (c) => add(c.A.hip, [72, -98]), bend: -1 } },
    },
    hack_squat: {
      camera: "side",
      back: (e) => { let a = e.ctx.A.ankN; return poly([[a[0] - 30, G], [a[0] + 60, G], [a[0] + 52, a[1] + 8], [a[0] - 22, a[1] + 16]], C.metalD) + line([a[0] - 175, G - 8], [a[0] - 40, a[1] - 300], C.metal, 9) + line([a[0] - 140, G - 8], [a[0] - 5, a[1] - 300], C.metal, 9); },
      mid: (e) => { let j = e.j, up = j.up, b = vec(j.torso + 90); let p1 = add(add(j.hip, b, -19), up, -8), p2 = add(add(j.hip, b, -19), up, 98); return limb(p1, p2, 10, 10, C.pad) + limb(add(j.sho, b, -6), add(add(j.sho, b, 14), up, 6), 8, 7, C.padL); },
      A: { torso: 196, thN: 14, shN: -6, thF: 14, shF: -6, ftN: 108, ftF: 108, anchor: { j: "ankN", at: [CX + 40, G - 30] }, armRel: true, uaN: 26, faN: 168, uaF: 22, faF: 168 },
      B: { thN: 92, shN: -34, thF: 92, shF: -34, torso: 197 },
    },
    reverse_lunge: {
      camera: "side",
      A: { ...STAND, armRel: true, uaN: -28, faN: 62, uaF: -28, faF: 62, ikFootF: { to: [CX - 2, G - 9], bend: 1 }, ftF: 90 },
      B: { thN: 84, shN: -4, torso: 176, ikFootF: { to: [CX - 118, G - 18], bend: 1 }, ftF: 145 },
    },
    split_squat: {
      camera: "side",
      A: { ...STAND, anchor: { j: "ankN", at: [CX + 50, G - 9] }, thN: 24, shN: -14, armRel: true, uaN: -28, faN: 62, uaF: -28, faF: 62, ikFootF: { to: [CX - 66, G - 18], bend: 1 }, ftF: 145 },
      B: { thN: 86, shN: -6, torso: 177 },
    },
    hinge: {
      camera: "side",
      A: { ...STAND, armRel: true, uaN: -28, faN: 62, uaF: -28, faF: 62 },
      B: { thN: 14, shN: -10, thF: 14, shF: -10, torso: 106 },
    },
    db_rdl: {
      camera: "side", ...dbEnds,
      A: { ...STAND, uaN: 2, faN: 2, uaF: 0, faF: 0 },
      B: { thN: 15, shN: -11, thF: 15, shF: -11, torso: 108, uaN: 4, faN: 4, uaF: 2, faF: 2 },
    },
    bridge: {
      camera: "side",
      A: { anchor: { j: "sho", at: [118, G - 15] }, torso: -84, neck: 0, ikFootN: { to: [CX + 70, G - 9], bend: 1 }, ikFootF: { to: [CX + 70, G - 9], bend: 1 }, uaN: 88, faN: 90, uaF: 88, faF: 90 },
      B: { torso: -66 },
    },
    hip_thrust: {
      camera: "side",
      back: () => EQ.bench(30, 128, G - 64, 14),
      A: { anchor: { j: "sho", at: [122, G - 74] }, torso: -130, neck: 12, ikFootN: { to: [CX + 92, G - 9], bend: 1 }, ikFootF: { to: [CX + 92, G - 9], bend: 1 }, uaN: -92, faN: -40, uaF: -92, faF: -40 },
      B: { torso: -92, neck: 22 },
    },
    kickback: {
      camera: "side",
      back: () => EQ.wall(318),
      A: { ...STAND, anchor: { j: "ankF", at: [CX + 10, G - 9] }, torso: 166, thN: 6, shN: 4, ikHandN: { to: [316, G - 238], bend: -1 }, ikHandF: { to: [316, G - 232], bend: -1 } },
      B: { thN: -32, shN: -24, torso: 163, ftN: 100 },
    },
    abduction: {
      camera: "front",
      A: { torso: 180, anchor: { j: "ankF", at: [CX - 11, G - 9] }, thN: 2, shN: 2, thF: 0, shF: 0, uaN: 28, faN: -40, uaF: 28, faF: -40 },
      B: { thN: 34, shN: 34, torso: 176 },
    },
    leg_curl: {
      camera: "side",
      back: (e) => { let h = e.ctx.A.hip; return seatAt(h[0] - 40, h[1] + 14, 96) + limb([h[0] - 34, h[1] + 10], [h[0] - 44, h[1] - 96], 10, 10, C.pad) + EQ.stack(h[0] - 100, G - 200, 180) + rect(h[0] + 60, G - 40, 14, 40, C.metalD, 3); },
      front: (e) => { let k = e.j.kneN, a = e.j.ankN; let roll = add(a, vec(e.j.shN + 90), -2); return limb(add(k, [-16, -18]), add(k, [26, -18]), 7, 7, C.padL) + line(add(k, [4, 4]), roll, C.metal, 7) + EQ.pad(add(roll, vec(e.j.shN - 90), 13), add(roll, vec(e.j.shN - 90), 0), 8.5, C.padL) + circle(add(k, [4, 4]), 6, C.metalD); },
      A: { root: [170, G - 118], torso: 192, neck: -8, thN: 90, shN: 82, thF: 90, shF: 82, ftN: 175, ftF: 175, uaN: 20, faN: 82, uaF: 18, faF: 80 },
      B: { shN: -4, shF: -4, ftN: 80, ftF: 80 },
    },
    leg_extension: {
      camera: "side",
      back: (e) => { let h = e.ctx.A.hip; return seatAt(h[0] - 40, h[1] + 14, 96) + limb([h[0] - 34, h[1] + 10], [h[0] - 44, h[1] - 96], 10, 10, C.pad) + EQ.stack(h[0] - 100, G - 200, 180); },
      front: (e) => { let k = e.j.kneN, a = e.j.ankN; let roll = add(a, vec(e.j.shN + 90), 13); return line(add(k, [4, 4]), roll, C.metal, 7) + circle(roll, 9, C.padL) + circle(add(k, [4, 4]), 6, C.metalD); },
      A: { root: [170, G - 118], torso: 186, neck: -4, thN: 90, shN: -4, thF: 90, shF: -4, ftN: 80, ftF: 80, uaN: 20, faN: 82, uaF: 18, faF: 80 },
      B: { shN: 84, shF: 84, ftN: 170, ftF: 170 },
    },
    calf: {
      camera: "side",
      A: { ...STAND, anchor: { j: "toeN", at: [CX + 22, G - 3] }, uaN: 6, faN: 10, uaF: 2, faF: 6 },
      B: { ftN: 52, ftF: 52 },
    },
    wall_push: {
      camera: "side", back: () => EQ.wall(318),
      A: { torso: 158, thN: -22, shN: -22, thF: -22, shF: -22, ftN: 90, ftF: 90, anchor: { j: "ankN", at: [CX - 58, G - 9] }, neck: 2, ikHandN: { to: [316, G - 214], bend: -1 }, ikHandF: { to: [316, G - 210], bend: -1 } },
      B: { torso: 143, thN: -37, shN: -37, thF: -37, shF: -37, ftN: 70, ftF: 70 },
    },
    incline_push: {
      camera: "side", back: () => EQ.bench(250, 360, G - 82, 14),
      A: { torso: 128, thN: -52, shN: -52, thF: -52, shF: -52, ftN: 40, ftF: 40, anchor: { j: "toeN", at: [48, G - 3] }, ikHandN: { to: [276, G - 86], bend: -1 }, ikHandF: { to: [272, G - 86], bend: -1 } },
      B: { torso: 116, thN: -64, shN: -64, thF: -64, shF: -64, ftN: 30, ftF: 30 },
    },
    pushup: {
      camera: "side",
      A: { torso: 114, thN: -66, shN: -66, thF: -66, shF: -66, ftN: 26, ftF: 26, anchor: { j: "toeN", at: [52, G - 3] }, ikHandN: { to: (c) => [c.A.shoN[0] + 6, G - 7], bend: -1 }, ikHandF: { to: (c) => [c.A.shoN[0] + 2, G - 7], bend: -1 } },
      B: { torso: 99, thN: -81, shN: -81, thF: -81, shF: -81, ftN: 12, ftF: 12 },
    },
    floor_press: {
      camera: "side", ...dbs(0),
      A: { anchor: { j: "sho", at: [120, G - 15] }, torso: -88, ikFootN: { to: [CX + 66, G - 9], bend: 1 }, ikFootF: { to: [CX + 66, G - 9], bend: 1 }, uaN: 176, faN: 178, uaF: 174, faF: 176 },
      B: { uaN: 96, faN: 178, uaF: 94, faF: 176 },
    },
    incline_press: {
      camera: "side", ...dbs(0),
      back: (e) => { let h = e.ctx.A.hip, b = vec(222 + 90); return limb(add(add(h, b, -17), vec(222), -6), add(add(h, b, -17), vec(222), 104), 9, 9, C.pad) + EQ.bench(h[0] - 40, h[0] + 28, h[1] + 14, 12) + line([h[0] - 50, h[1] + 30], [h[0] - 74, G - 4], C.metalD, 7); },
      A: { root: [178, G - 112], torso: 222, neck: -10, ikFootN: { to: [CX + 80, G - 9], bend: 1 }, ikFootF: { to: [CX + 74, G - 9], bend: 1 }, uaN: 162, faN: 168, uaF: 158, faF: 164 },
      B: { uaN: 26, faN: 172, uaF: 22, faF: 168 },
    },
    chest_press: {
      camera: "side",
      back: (e) => { let h = e.ctx.A.hip; return limb([h[0] - 22, h[1] + 4], [h[0] - 26, h[1] - 104], 11, 11, C.pad) + seatAt(h[0] - 36, h[1] + 14, 80) + EQ.stack(h[0] - 86, G - 230, 210) + rect(h[0] - 70, G - 260, 140, 12, C.metalD, 4); },
      handN: (e) => EQ.handle(e.j.wriN, 0) + line([CX + 60, G - 260 + 6], add(e.j.wriN, [0, -8]), C.metal, 7),
      handF: (e) => EQ.handle(e.j.wriF, 0),
      A: { root: [158, G - 118], torso: 184, thN: 88, shN: -2, thF: 88, shF: -2, ikHandN: { to: (c) => add(c.A.shoN, [36, 12]), bend: -1 }, ikHandF: { to: (c) => add(c.A.shoN, [32, 12]), bend: -1 } },
      B: { ikHandN: { to: (c) => add(c.A.shoN, [98, 6]), bend: -1 }, ikHandF: { to: (c) => add(c.A.shoN, [94, 6]), bend: -1 } },
    },
    db_press: {
      camera: "side", ...dbs(0),
      back: (e) => { let h = e.ctx.A.hip; return limb([h[0] - 22, h[1] + 4], [h[0] - 24, h[1] - 92], 10, 10, C.pad) + EQ.bench(h[0] - 36, h[0] + 30, h[1] + 14, 12); },
      A: { root: [180, G - 118], torso: 181, thN: 88, shN: -4, thF: 88, shF: -4, uaN: 58, faN: 176, uaF: 54, faF: 172 },
      B: { uaN: 170, faN: 176, uaF: 166, faF: 172 },
    },
    lateral: {
      camera: "front",
      handN: (e) => EQ.db(e.j.wriN, 90 - (e.j.faN || 0)), handF: (e) => EQ.db(e.j.wriF, -90 + (e.j.faF || 0)),
      A: { torso: 180, anchor: { j: "ankN", at: [CX + 14, G - 9] }, thN: 1, thF: 1, shN: 1, shF: 1, uaN: 10, faN: 12, uaF: 10, faF: 12 },
      B: { uaN: 84, faN: 80, uaF: 84, faF: 80 },
    },
    cable_lateral: {
      camera: "front",
      back: () => EQ.tower(330) + EQ.pulley([314, G - 26]),
      front: (e) => EQ.cable([314, G - 26], e.j.wriF) + EQ.handle(e.j.wriF, 0),
      A: { torso: 180, anchor: { j: "ankN", at: [CX + 16, G - 9] }, thN: 1, thF: 1, shN: 1, shF: 1, uaN: 40, faN: 70, uaF: -14, faF: -22 },
      B: { uaF: 84, faF: 80 },
    },
    band_lateral: {
      camera: "front",
      front: (e) => EQ.band(add(e.j.ankN, [0, 8]), e.j.wriN) + EQ.band(add(e.j.ankF, [0, 8]), e.j.wriF),
      A: { torso: 180, anchor: { j: "ankN", at: [CX + 14, G - 9] }, thN: 1, thF: 1, shN: 1, shF: 1, uaN: 8, faN: 10, uaF: 8, faF: 10 },
      B: { uaN: 80, faN: 76, uaF: 80, faF: 76 },
    },
    rear_fly: {
      camera: "rear",
      back: () => rect(CX - 34, G - 150, 68, 150, C.metalD, 6) + rect(CX - 60, G - 8, 120, 8, C.metalD, 3),
      handN: (e) => EQ.db(e.j.wriN, 90 - e.j.faN), handF: (e) => EQ.db(e.j.wriF, -90 + e.j.faF),
      A: { torso: 180, anchor: { j: "ankN", at: [CX + 14, G - 9] }, thN: 2, thF: 2, shN: 2, shF: 2, uaN: 6, faN: 6, uaF: 6, faF: 6 },
      B: { uaN: 82, faN: 80, uaF: 82, faF: 80 },
    },
    reverse_machine: {
      camera: "rear",
      back: (e) => rect(CX - 8, 40, 16, G - 40, C.metal, 4) + rect(CX - 50, G - 8, 100, 8, C.metalD, 3) + rect(CX - 34, e.ctx.A.hip[1] + 12, 68, 14, C.pad, 5),
      handN: (e) => EQ.handle(e.j.wriN, 0), handF: (e) => EQ.handle(e.j.wriF, 0),
      A: { root: [CX, G - 118], torso: 180, thN: 14, shN: 0, thF: 14, shF: 0, legNScale: 0.75, legFScale: 0.75, uaN: 82, faN: 84, uaF: 82, faF: 84, armScale: 0.42 },
      B: { armScale: 1, uaN: 86, faN: 88, uaF: 86, faF: 88 },
    },
    prone_w: {
      camera: "side",
      A: { root: [222, G - 17], torso: 90, neck: 0, thN: -92, shN: -92, thF: -92, shF: -92, ftN: -20, ftF: -20, uaN: -84, faN: 92, uaF: -84, faF: 92 },
      B: { uaN: -104, faN: 108, uaF: -104, faF: 108, neck: -3 },
    },
    db_row: {
      camera: "side", handN: (e) => EQ.dbEnd(e.j.wriN),
      back: (e) => EQ.bench(e.ctx.A.wriF[0] - 120, e.ctx.A.wriF[0] + 18, e.ctx.A.wriF[1] + 6, 14),
      A: { root: [170, G - 150], torso: 98, neck: -6, thF: 0, shF: -92, ftF: -90, ikFootN: { to: [150, G - 9], bend: 1 }, ftN: 90, uaF: 2, faF: 2, uaN: 4, faN: 2 },
      B: { uaN: -136, faN: 6 },
    },
    cable_row: {
      camera: "side",
      back: () => rect(330, G - 160, 30, 160, C.metal, 4) + EQ.pulley([330, G - 96]) + rect(120, G - 52, 92, 12, C.pad, 5) + rect(150, G - 40, 14, 40, C.metalD, 3) + rect(110, G - 6, 240, 6, C.metalD, 2) + poly([[316, G - 70], [330, G - 118], [338, G - 118], [326, G - 66]], C.metalD),
      handN: (e) => EQ.cable([330, G - 96], e.j.wriN) + EQ.handle(e.j.wriN, 0),
      A: { root: [160, G - 66], torso: 162, neck: -6, ikFootN: { to: [300, G - 90], bend: -1 }, ikFootF: { to: [296, G - 90], bend: -1 }, ftN: 168, ftF: 168, ikHandN: { to: [288, G - 120], bend: -1 }, ikHandF: { to: [284, G - 120], bend: -1 } },
      B: { torso: 184, neck: 0, ikHandN: { to: [214, G - 112], bend: -1 }, ikHandF: { to: [210, G - 112], bend: -1 } },
    },
    band_row: {
      camera: "side",
      back: () => EQ.post(352, G - 300) + circle([348, G - 186], 5, C.metalD),
      handN: (e) => EQ.band([348, G - 186], e.j.wriN) + EQ.handle(e.j.wriN, 0),
      A: { ...STAND, anchor: { j: "ankN", at: [CX - 30, G - 9] }, thN: 10, shN: -8, thF: 10, shF: -8, torso: 176, ikHandN: { to: (c) => [c.A.shoN[0] + 96, c.A.shoN[1] + 10], bend: -1 }, ikHandF: { to: (c) => [c.A.shoN[0] + 92, c.A.shoN[1] + 10], bend: -1 } },
      B: { torso: 182, ikHandN: { to: (c) => [c.A.shoN[0] + 22, c.A.shoN[1] + 36], bend: -1 }, ikHandF: { to: (c) => [c.A.shoN[0] + 18, c.A.shoN[1] + 36], bend: -1 } },
    },
    pulldown: {
      camera: "side",
      back: (e) => { let h = e.ctx.A.hip; return rect(h[0] - 96, 30, 24, G - 30, C.metal, 4) + rect(h[0] - 96, 30, 150, 14, C.metalD, 4) + EQ.pulley([h[0] + 22, 46]) + EQ.stack(h[0] - 84, G - 180, 160) + seatAt(h[0] - 36, h[1] + 14, 74); },
      handN: (e) => EQ.cable([e.ctx.A.hip[0] + 22, 46], add(e.j.wriN, [0, -6])) + limb(add(e.j.wriN, [-12, -4]), add(e.j.wriN, [14, -4]), 4, 4, C.metalD),
      front: (e) => { let k = e.ctx.A.kneN; return limb(add(k, [-14, -20]), add(k, [14, -20]), 8, 8, C.padL) + line(add(k, [0, -20]), [k[0] - 40, e.ctx.A.hip[1] + 20], C.metalD, 6); },
      A: { root: [190, G - 120], torso: 186, thN: 88, shN: -2, thF: 88, shF: -2, uaN: 168, faN: 172, uaF: 166, faF: 170 },
      B: { torso: 194, uaN: 30, faN: 166, uaF: 28, faF: 164 },
    },
    band_pull: {
      camera: "side",
      back: () => EQ.post(330, 40) + circle([326, 70], 5, C.metalD),
      handN: (e) => EQ.band([326, 70], e.j.wriN) + EQ.handle(e.j.wriN, 0),
      A: { root: [180, G - 110], torso: 176, thN: -2, shN: -88, thF: -2, shF: -88, ftN: 0, ftF: 0, uaN: 150, faN: 156, uaF: 148, faF: 154 },
      B: { torso: 182, uaN: 24, faN: 154, uaF: 22, faF: 152 },
    },
    curl: {
      camera: "side", ...dbs(0),
      A: { ...STAND, uaN: 4, faN: 6, uaF: 2, faF: 4 },
      B: { faN: 148, faF: 146, uaN: 10, uaF: 8 },
    },
    hammer: {
      camera: "side", handN: (e) => EQ.db(e.j.wriN, e.j.faN - 90), handF: (e) => EQ.db(e.j.wriF, e.j.faF - 90, true),
      A: { ...STAND, uaN: 4, faN: 6, uaF: 2, faF: 4 },
      B: { faN: 146, faF: 144, uaN: 10, uaF: 8 },
    },
    pushdown: {
      camera: "side",
      back: () => EQ.tower(330, 40) + EQ.pulley([318, 64]),
      handN: (e) => EQ.cable([318, 64], add(e.j.wriN, [4, -2])) + line(add(e.j.wriN, [4, -2]), add(e.j.wriN, [8, 12]), C.plate, 5),
      A: { ...STAND, anchor: { j: "ankN", at: [CX - 10, G - 9] }, torso: 170, thN: 6, shN: -4, thF: 6, shF: -4, uaN: -2, faN: 128, uaF: -4, faF: 126 },
      B: { faN: 8, faF: 6 },
    },
    plank: {
      camera: "side",
      A: { torso: 102, thN: -78, shN: -78, thF: -78, shF: -78, ftN: 22, ftF: 22, anchor: { j: "toeN", at: [60, G - 3] }, uaN: 2, faN: 90, uaF: 0, faF: 90, neck: -6 },
      B: { torso: 102.6, thN: -77.4, shN: -77.4, thF: -77.4, shF: -77.4 },
    },
    dead_bug: {
      camera: "side",
      A: { root: [230, G - 19], torso: -90, neck: 0, thN: 178, shN: 90, thF: 178, shF: 90, ftN: 170, ftF: 170, uaN: 180, faN: 180, uaF: 180, faF: 180 },
      B: { uaN: -104, faN: -100, thF: 92, shF: 94, ftF: 170 },
    },
    bird_dog: {
      camera: "side",
      A: { root: [158, G - 84], torso: 104, neck: -14, thN: 0, shN: -92, thF: 0, shF: -92, ftN: -90, ftF: -90, uaN: -2, faN: -2, uaF: -2, faF: -2 },
      B: { uaN: 98, faN: 98, thF: -96, shF: -94, ftF: -10 },
    },
    walk: {
      camera: "side",
      custom: (t) => {
        let ph = Math.sin((2 * Math.PI * t) / 2), ab = Math.abs(Math.cos((2 * Math.PI * t) / 2));
        let k1 = Math.max(0, -Math.sin((2 * Math.PI * t) / 2 + 0.6)), k2 = Math.max(0, Math.sin((2 * Math.PI * t) / 2 + 0.6));
        return { root: [CX, G - 157 + 4 * (1 - ab)], torso: 178, thN: 24 * ph, shN: 24 * ph - 34 * k1, thF: -24 * ph, shF: -24 * ph - 34 * k2, ftN: 90, ftF: 90, uaN: -22 * ph, faN: -22 * ph + 30, uaF: 22 * ph, faF: 22 * ph + 30 };
      },
      A: { ...STAND },
    },
    cycle: {
      camera: "side",
      back: () => line([150, G - 110], [140, G - 4], C.metalD, 9) + line([150, G - 110], [270, G - 140], C.metalD, 8) + line([270, G - 140], [276, G - 4], C.metalD, 9) + rect(110, G - 8, 190, 8, C.metalD, 3) + rect(132, G - 128, 46, 10, C.pad, 5) + line([270, G - 140], [262, G - 196], C.metal, 6) + rect(250, G - 202, 30, 8, C.pad, 4) + circle([206, G - 64], 26, "none", `stroke="${C.metalD}" stroke-width="6"`),
      front: () => circle([206, G - 64], 6, C.metal),
      custom: (t) => {
        let a = (2 * Math.PI * t) / 2, c = [206, G - 64], r = 22;
        let pN = [c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)], pF = [c[0] - r * Math.sin(a), c[1] - r * Math.cos(a)];
        return { root: [156, G - 136], torso: 150, neck: -20, ikFootN: { to: pN, bend: 1 }, ikFootF: { to: pF, bend: 1 }, ftN: 96, ftF: 96, ikHandN: { to: [262, G - 206], bend: -1 }, ikHandF: { to: [258, G - 206], bend: -1 } };
      },
      A: { root: [156, G - 136], torso: 150 },
    },
    cat_cow: {
      camera: "side",
      A: { root: [158, G - 84], torso: 104, neck: 18, curve: -9, thN: 0, shN: -92, thF: 0, shF: -92, ftN: -90, ftF: -90, uaN: -2, faN: -2, uaF: -2, faF: -2 },
      B: { neck: -38, curve: 12 },
    },
    /* ---- calisthenics & gym additions ---- */
    pull_up: {
      camera: "side",
      back: () => rect(70, 92, 270, 8, C.metalD, 4) + EQ.post(80, 92) + EQ.post(330, 92),
      front: () => EQ.bar([CX + 8, 100]),
      A: { anchor: { j: "wriN", at: [CX + 8, 100] }, torso: 180, uaN: 176, faN: 178, uaF: 174, faF: 176, thN: 6, shN: -10, thF: 4, shF: -14, ftN: 36, ftF: 36, neck: -4 },
      B: { uaN: 22, faN: 172, uaF: 20, faF: 170, torso: 172, thN: 16, shN: -6, thF: 14, shF: -10 },
    },
    chin_up: {
      camera: "side",
      back: () => rect(70, 92, 270, 8, C.metalD, 4) + EQ.post(80, 92) + EQ.post(330, 92),
      front: () => EQ.bar([CX + 8, 100]),
      A: { anchor: { j: "wriN", at: [CX + 8, 100] }, torso: 180, uaN: 178, faN: 178, uaF: 176, faF: 176, thN: 6, shN: -10, thF: 4, shF: -14, ftN: 36, ftF: 36, neck: -4 },
      B: { uaN: 6, faN: 170, uaF: 4, faF: 168, torso: 176, thN: 12, shN: -4, thF: 10, shF: -8 },
    },
    dip: {
      camera: "side",
      back: () => EQ.post(130, G - 190) + EQ.post(280, G - 190) + rect(120, G - 194, 170, 8, C.metalD, 4),
      front: () => EQ.bar([CX + 2, G - 190]),
      A: { anchor: { j: "wriN", at: [CX + 2, G - 196] }, torso: 178, uaN: 0, faN: 2, uaF: -2, faF: 0, thN: 18, shN: -66, thF: 14, shF: -72, ftN: 30, ftF: 30 },
      B: { torso: 162, uaN: -64, faN: 10, uaF: -66, faF: 8, thN: 24, shN: -62, thF: 20, shF: -68 },
    },
    pike_pushup: {
      camera: "side",
      A: { torso: 60, thN: -28, shN: -28, thF: -28, shF: -28, ftN: 40, ftF: 40, anchor: { j: "toeN", at: [92, G - 3] }, neck: 30, ikHandN: { to: (c) => [c.A.shoN[0] + 10, G - 7], bend: -1 }, ikHandF: { to: (c) => [c.A.shoN[0] + 6, G - 7], bend: -1 } },
      B: { torso: 40, neck: 30 },
    },
    diamond_pushup: {
      camera: "side",
      A: { torso: 114, thN: -66, shN: -66, thF: -66, shF: -66, ftN: 26, ftF: 26, anchor: { j: "toeN", at: [52, G - 3] }, ikHandN: { to: (c) => [c.A.shoN[0] + 22, G - 7], bend: -1 }, ikHandF: { to: (c) => [c.A.shoN[0] + 18, G - 7], bend: -1 } },
      B: { torso: 100, thN: -80, shN: -80, thF: -80, shF: -80, ftN: 12, ftF: 12 },
    },
    inverted_row: {
      camera: "side",
      back: () => EQ.post(300, G - 200) + rect(220, G - 174, 120, 7, C.metalD, 3),
      front: () => EQ.bar([290, G - 170]),
      A: { torso: 104, thN: -76, shN: -76, thF: -76, shF: -76, ftN: 172, ftF: 172, anchor: { j: "ankN", at: [58, G - 11] }, neck: -4, ikHandN: { to: [290, G - 170], bend: -1 }, ikHandF: { to: [286, G - 170], bend: -1 } },
      B: { torso: 124, thN: -56, shN: -56, thF: -56, shF: -56, ftN: 168, ftF: 168 },
    },
    hanging_knee_raise: {
      camera: "side",
      back: () => rect(70, 92, 270, 8, C.metalD, 4) + EQ.post(80, 92) + EQ.post(330, 92),
      front: () => EQ.bar([CX + 8, 100]),
      A: { anchor: { j: "wriN", at: [CX + 8, 100] }, torso: 180, uaN: 176, faN: 178, uaF: 174, faF: 176, thN: 4, shN: -4, thF: 2, shF: -6, ftN: 36, ftF: 36 },
      B: { torso: 172, thN: 100, shN: 6, thF: 98, shF: 4, ftN: 70, ftF: 70, uaN: 168, uaF: 166 },
    },
    machine_shoulder_press: {
      camera: "side",
      back: (e) => { let h = e.ctx.A.hip; return limb([h[0] - 22, h[1] + 4], [h[0] - 26, h[1] - 112], 11, 11, C.pad) + seatAt(h[0] - 36, h[1] + 14, 74) + rect(h[0] - 70, 50, 18, G - 50, C.metal, 4) + rect(h[0] - 70, 50, 120, 12, C.metalD, 4); },
      handN: (e) => EQ.handle(e.j.wriN, 0) + line([e.ctx.A.hip[0] - 10, 62], add(e.j.wriN, [0, -6]), C.metal, 6),
      handF: (e) => EQ.handle(e.j.wriF, 0),
      A: { root: [184, G - 118], torso: 184, thN: 88, shN: -4, thF: 88, shF: -4, uaN: 58, faN: 176, uaF: 54, faF: 172 },
      B: { uaN: 170, faN: 176, uaF: 166, faF: 172 },
    },
    straight_arm_pulldown: {
      camera: "side",
      back: () => EQ.tower(340, 40) + EQ.pulley([326, 66]),
      handN: (e) => EQ.cable([326, 66], e.j.wriN) + EQ.handle(e.j.wriN, 0),
      A: { ...STAND, anchor: { j: "ankN", at: [CX - 30, G - 9] }, thN: 12, shN: -10, thF: 12, shF: -10, torso: 156, uaN: 150, faN: 150, uaF: 148, faF: 148 },
      B: { uaN: 14, faN: 14, uaF: 12, faF: 12, torso: 160 },
    },
    face_pull: {
      camera: "side",
      back: () => EQ.tower(340, 40) + EQ.pulley([326, G - 252]),
      handN: (e) => EQ.cable([326, G - 252], e.j.wriN) + line(e.j.wriN, add(e.j.wriN, [6, 10]), C.plate, 5),
      A: { ...STAND, anchor: { j: "ankN", at: [CX - 20, G - 9] }, thN: 8, shN: -6, thF: 8, shF: -6, torso: 176, ikHandN: { to: (c) => add(c.A.shoN, [96, -14]), bend: 1 }, ikHandF: { to: (c) => add(c.A.shoN, [92, -14]), bend: 1 } },
      B: { torso: 182, ikHandN: { to: (c) => add(c.A.shoN, [4, -30]), bend: 1 }, ikHandF: { to: (c) => add(c.A.shoN, [0, -30]), bend: 1 } },
    },
    cable_curl: {
      camera: "side",
      back: () => EQ.tower(340, 120) + EQ.pulley([326, G - 24]),
      handN: (e) => EQ.cable([326, G - 24], e.j.wriN) + EQ.handle(e.j.wriN, 0),
      A: { ...STAND, anchor: { j: "ankN", at: [CX - 20, G - 9] }, uaN: 4, faN: 8, uaF: 2, faF: 6 },
      B: { faN: 146, faF: 144, uaN: 10, uaF: 8 },
    },
  };
  /* legacy V1 catalog index -> rig id (from BetterMe_Kit/legacy.json; null keeps the V1 player) */
  const LEGACY = { 4: "squat", 5: "calf", 7: "hinge", 9: "goblet", 10: "plank" };
  const api = { render, scene, poseAt, has: (id) => !!SPECS[id], ids: () => Object.keys(SPECS).filter((k) => k[0] !== "_"), SPECS, LEGACY, DUR, W, H, C };
  if (typeof module !== "undefined") module.exports = api;
  root.RIG = api;
})(typeof window !== "undefined" ? window : globalThis);
