import {
  CALM,
  TAU,
  R,
  clamp,
  $,
  pluck,
  dart,
  ROMAN,
  GOLD,
  at,
  pen,
} from "../engine";
/* ---------- a workflow drawn as canal locks ---------- */
export const keyflow = async (el) => {
  const c = $("canvas", el),
    btn = $("[data-approve]", el);
  await document.fonts.load(`30px ${ROMAN}`).catch(() => {});
  let x,
    W,
    H,
    ink,
    bg,
    sc,
    small,
    L,
    paths,
    still,
    dirty = 1,
    open = 0,
    want = 0,
    timer = 0,
    spawn = 0,
    flip = 0,
    water = [];
  const HW = 22,
    DEP = 24;
  /* drawn along u (downstream) and v (across); a phone turns the drawing to run downward */
  const P = (u, v) => (small ? [v, u] : [u, v]);
  const build = () => {
    [x, W, H, ink] = pen(c);
    bg = getComputedStyle(c).backgroundColor;
    small = W < 700;
    L = small
      ? {
          w: 390,
          h: 780,
          mid: 195,
          off: 100,
          read: 52,
          sort: 158,
          split: 222,
          rep: 330,
          join: 440,
          pool: [490, 565],
          gate: 568,
          send: 700,
          bw: [64, 62, 64, 64],
          bh: [150, 120, 170, 130],
        }
      : {
          w: 1440,
          h: 540,
          mid: 270,
          off: 140,
          read: 150,
          sort: 400,
          split: 520,
          rep: 700,
          join: 880,
          pool: [950, 1070],
          gate: 1074,
          send: 1300,
          bw: [190, 150, 230, 160],
          bh: [100, 100, 96, 100],
        };
    sc = Math.min(W / L.w, H / L.h);
    const m = L.mid,
      o = L.off;
    paths = [-1, 1].map((s) => {
      const p = [
          [L.read, m],
          [L.split - 20, m],
          [L.split, m + s * 20],
          [L.split, m + s * (o - 20)],
          [L.split + 20, m + s * o],
          [L.join - 20, m + s * o],
          [L.join, m + s * (o - 20)],
          [L.join, m + s * 20],
          [L.join + 20, m],
          [L.send, m],
        ],
        d = [0];
      for (let i = 1; i < p.length; i++)
        d.push(
          d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
        );
      return {
        p,
        d,
        len: d[d.length - 1],
        gate: d[d.length - 1] - (L.send - L.gate),
      };
    });
    still = drawStill();
    const [a, b] = P(L.gate, m),
      ox = (W - L.w * sc) / 2;
    btn.style.left = ox + (small ? L.mid + 112 : a) * sc + "px";
    btn.style.top = (small ? L.gate * sc - 22 : (m + 92) * sc) + "px";
    water = [];
    for (let i = 0; i < (CALM ? 900 : 700); i++) step(0.05);
    dirty = 1;
  };
  const at = (path, s) => {
    const { p, d } = path;
    let i = 1;
    while (i < p.length - 1 && d[i] < s) i++;
    const t = clamp((s - d[i - 1]) / (d[i] - d[i - 1]), 0, 1),
      a = p[i - 1],
      b = p[i];
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      b[0] - a[0],
      b[1] - a[1],
    ];
  };
  const poly = (g, pts, close) => {
    g.beginPath();
    pts.forEach((q, i) => g[i ? "lineTo" : "moveTo"](...P(...q)));
    close && g.closePath();
  };
  const seg = (g, a, b, w) => {
    g.lineWidth = w;
    poly(g, [a, b]);
    g.stroke();
  };
  const pound = () => {
    const [a, b] = L.pool,
      m = L.mid,
      h = small ? 62 : 62;
    return [
      [a - 22, m - HW],
      [a, m - h],
      [b - 10, m - h],
      [L.gate, m - HW],
      [L.gate, m + HW],
      [b - 10, m + h],
      [a, m + h],
      [a - 22, m + HW],
    ];
  };
  /* banks: a heavy kerb, a fine line, and short ticks for the stonework */
  const drawStill = () => {
    const s = document.createElement("canvas"),
      R0 = Math.min(2, devicePixelRatio || 1);
    s.width = W * R0;
    s.height = H * R0;
    const g = s.getContext("2d");
    g.setTransform(R0 * sc, 0, 0, R0 * sc, ((W - L.w * sc) / 2) * R0, 0);
    g.strokeStyle = g.fillStyle = ink;
    g.lineJoin = "bevel";
    const ways = paths.map((q) => q.p);
    const trace = () =>
      ways.forEach((p) => {
        poly(g, p);
        g.stroke();
      });
    g.lineCap = "butt";
    g.lineWidth = HW * 2 + 22;
    g.setLineDash([1.3, 6]);
    ways.forEach((p) =>
      p.slice(1).forEach((q, i) => {
        poly(g, [p[i], q]);
        g.stroke();
      }),
    );
    g.setLineDash([]);
    const hole = (w, col) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      trace();
    };
    hole(HW * 2 + 10, bg);
    hole(HW * 2 + 6, ink);
    hole(HW * 2 + 2, bg);
    hole(HW * 2 - 5, ink);
    hole(HW * 2 - 7, bg);
    g.strokeStyle = ink;
    const q = pound();
    poly(g, q, 1);
    g.fillStyle = bg;
    g.fill();
    g.lineWidth = 3;
    g.stroke();
    g.save();
    g.clip();
    g.lineWidth = 0.6;
    poly(g, q, 1);
    g.lineWidth = 10;
    g.setLineDash([1.2, 5]);
    g.stroke();
    g.setLineDash([]);
    g.restore();
    g.fillStyle = ink;
    return s;
  };
  const block = (u, v, i, label) => {
    const bw = L.bw[i],
      bh = L.bh[i],
      [cx, cy] = P(u, v),
      w = small ? bh : bw,
      h = small ? bw : bh,
      X = cx - w / 2,
      Y = cy - h / 2 - DEP / 2,
      d = small ? 18 : DEP;
    x.fillStyle = bg;
    x.strokeStyle = ink;
    x.lineJoin = "round";
    const face = [
      [X, Y + h],
      [X + w, Y + h],
      [X + w - 5, Y + h + d],
      [X + 5, Y + h + d],
    ];
    x.beginPath();
    face.forEach((q, j) => x[j ? "lineTo" : "moveTo"](...q));
    x.closePath();
    x.fill();
    x.lineWidth = 1.6;
    x.stroke();
    x.lineWidth = 1;
    x.beginPath();
    for (let a = X + 9; a < X + w - 6; a += a > X + w * 0.66 ? 3.4 : 8) {
      x.moveTo(a, Y + h + 2);
      x.lineTo(a, Y + h + d - 2);
    }
    x.stroke();
    x.fillRect(X, Y, w, h);
    x.lineWidth = 2.2;
    x.strokeRect(X, Y, w, h);
    x.lineWidth = 0.9;
    x.strokeRect(X + 7, Y + 7, w - 14, h - 14);
    x.lineWidth = 0.7;
    x.beginPath();
    for (const [a, b, da, db] of [
      [X, Y, 7, 7],
      [X + w, Y, -7, 7],
      [X, Y + h, 7, -7],
      [X + w, Y + h, -7, -7],
    ]) {
      x.moveTo(a, b);
      x.lineTo(a + da, b + db);
    }
    x.stroke();
    x.fillStyle = ink;
    x.textAlign = "center";
    x.textBaseline = "middle";
    const words = label.split(" ");
    let fs = small ? 22 : 30;
    x.font = `${fs}px ${ROMAN}`;
    const two = x.measureText(label).width > w - 24 && words.length > 1;
    (two ? words : [label]).forEach((t, j) =>
      x.fillText(t, cx, Y + h / 2 + (two ? (j - 0.5) * fs * 1.02 : 0)),
    );
  };
  const gate = () => {
    const m = L.mid,
      g = L.gate,
      e = open * open * (3 - 2 * open);
    x.strokeStyle = ink;
    x.lineCap = "round";
    /* mitre leaves meet pointing upstream; open, they lie along the banks */
    for (const s of [-1, 1]) {
      const piv = [g, m + s * (HW + 2)],
        a0 = Math.atan2(-s * (HW + 2), -13),
        a1 = s < 0 ? 0 : 0,
        len = Math.hypot(HW + 2, 13),
        ang = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * e,
        tip = [piv[0] + Math.cos(ang) * len, piv[1] + Math.sin(ang) * len];
      seg(x, piv, tip, 9);
      x.strokeStyle = bg;
      seg(x, piv, tip, 3);
      x.strokeStyle = ink;
      const tail = [piv[0] - Math.cos(ang) * 54, piv[1] - Math.sin(ang) * 54];
      seg(x, piv, tail, 6);
      const [px, py] = P(...piv);
      x.beginPath();
      x.arc(px, py, 7, 0, TAU);
      x.fillStyle = bg;
      x.fill();
      x.lineWidth = 2.4;
      x.stroke();
      x.fillStyle = ink;
    }
    x.lineCap = "butt";
  };
  const step = (dt) => {
    open += clamp(want - open, -dt * 1.1, dt * 1.1);
    if (want && (timer -= dt) < 0) {
      want = 0;
    }
    spawn -= dt;
    if (spawn < 0) {
      spawn = 0.11;
      flip ^= 1;
      water.push({
        k: flip,
        s: R() * 4,
        off: (R() - 0.5) * (HW * 1.3),
        sp: 66 + R() * 26,
        ph: R() * 9,
        held: 0,
      });
    }
    let held = 0;
    for (const q of water) held += q.held;
    for (let i = water.length - 1; i >= 0; i--) {
      const q = water[i],
        path = paths[q.k],
        [a, b] = L.pool;
      q.ph += dt;
      if (q.held) {
        if (open > 0.6 && R() < dt * (1.2 + (q.u - a) / 40)) {
          q.held = 0;
          q.s = path.gate - 4;
          q.sp = 110 + R() * 30;
        } else {
          const du = q.tu - q.u,
            dv = q.tv - q.v,
            d = Math.hypot(du, dv) + 0.01,
            sp = Math.min(60, d * 1.6);
          q.u += (du / d) * sp * dt;
          q.v += (dv / d) * sp * dt;
          if (d < 5) {
            q.tu = a + R() * (b - a - 4);
            q.tv = L.mid + (R() - 0.5) * 104;
          }
          continue;
        }
      }
      q.s += q.sp * dt;
      const before = path.gate - (L.gate - a);
      if (open < 0.6 && q.s > before && q.s < path.gate) {
        if (held > (small ? 60 : 110)) {
          water.splice(i, 1);
          continue;
        }
        const [u, v] = at(path, q.s);
        q.held = 1;
        held++;
        q.u = u;
        q.v = v + q.off;
        q.tu = a + R() * (b - a - 4);
        q.tv = L.mid + (R() - 0.5) * 104;
        continue;
      }
      if (q.s > path.len) water.splice(i, 1);
    }
  };
  const draw = () => {
    const R0 = Math.min(2, devicePixelRatio || 1);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(still, 0, 0);
    x.setTransform(R0 * sc, 0, 0, R0 * sc, ((W - L.w * sc) / 2) * R0, 0);
    x.fillStyle = ink;
    x.beginPath();
    const z = small ? 0.8 : 1;
    let lead = null;
    const arrow = (u, v, du, dv) => {
      const [X, Y] = P(u, v),
        a = small ? Math.atan2(du, dv) : Math.atan2(dv, du),
        C = Math.cos(a) * z,
        S = Math.sin(a) * z;
      x.moveTo(X + 6 * C, Y + 6 * S);
      x.lineTo(X - 4 * C - 3.6 * S, Y - 4 * S + 3.6 * C);
      x.lineTo(X - 2 * C, Y - 2 * S);
      x.lineTo(X - 4 * C + 3.6 * S, Y - 4 * S - 3.6 * C);
    };
    for (const q of water) {
      if (q.held) {
        arrow(
          q.u + Math.sin(q.ph * 0.7) * 2,
          q.v + Math.cos(q.ph * 0.9) * 3,
          q.tu - q.u,
          q.tv - q.v,
        );
        continue;
      }
      const [u, v, du, dv] = at(paths[q.k], q.s),
        l = Math.hypot(du, dv),
        o = q.off + Math.sin(q.ph * 2) * 2,
        Q = [u - (dv / l) * o, v + (du / l) * o];
      arrow(Q[0], Q[1], du, dv);
      if (q.s > paths[q.k].gate + 20 && (!lead || q.s > lead[4]))
        lead = [Q[0], Q[1], du, dv, q.s];
    }
    x.fill();
    if (lead) {
      const [X, Y] = P(lead[0], lead[1]);
      dart(
        x,
        X,
        Y,
        small ? Math.atan2(lead[2], lead[3]) : Math.atan2(lead[3], lead[2]),
        1.7,
        GOLD,
      );
    }
    gate();
    const m = L.mid,
      o = L.off;
    block(L.read, m, 0, "Read mail");
    block(L.sort, m, 1, "Sort");
    block(L.rep, m - o, 2, "Bug report");
    block(L.rep, m + o, 2, "Feedback report");
    block(L.send, m, 3, "Send");
  };
  build();
  btn.addEventListener("click", () => {
    want = 1;
    timer = 9;
    pluck(196, 0.1, 1.2);
    pluck(294, 0.07, 1.6);
  });
  return {
    tick(dt) {
      if (c.clientWidth != W || c.clientHeight != H) build();
      const run = !CALM || want || open > 0;
      if (run) step(Math.min(dt, 0.05));
      const t = want ? "Approved" : "Approve";
      if (btn.textContent != t) btn.textContent = t;
      if (run || dirty) {
        draw();
        dirty = 0;
      }
    },
  };
};
