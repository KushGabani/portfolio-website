import {
  CALM,
  TAU,
  R,
  clamp,
  $,
  $$,
  pluck,
  dart,
  GOLD,
  at,
  pen,
  press,
} from "../engine";
/* ---------- augury ---------- */
export const augury = async (el) => {
  const c = $("canvas", el);
  let [x, W, H, ink] = pen(c);
  const small = W < 700,
    N = small ? 450 : 1100,
    X = new Float32Array(N),
    Y = new Float32Array(N),
    U = new Float32Array(N),
    V = new Float32Array(N),
    Z = new Float32Array(N);
  const btn = $$("[data-omen]", el),
    O = {
      fair: { sp: 148, co: 1, al: 1.8, tw: 0.3, n: 1 },
      unsettled: { sp: 170, co: 0.85, al: 1.3, tw: 1, n: 2 },
      storm: { sp: 212, co: 0.6, al: 0.8, tw: 2.4, n: 3 },
    };
  let o = O.fair,
    cur = { ...o },
    p = [-1e4, 0],
    clock = 1.2;
  const lag = new Float32Array(N),
    lat = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    lag[i] = clamp(0.5 + (R() + R() + R() - 1.5) * 0.62, -0.1, 1.1);
    lat[i] = (R() + R() + R() - 1.5) * 1.15;
  }
  lag[0] = -0.06;
  lat[0] = 0;
  for (let i = 0; i < N; i++) {
    const a = R() * TAU,
      r = Math.sqrt(R());
    X[i] = W * 0.64 + Math.cos(a) * r * W * 0.24;
    Y[i] = H * (small ? 0.62 : 0.45) + Math.sin(a) * r * H * 0.26;
    U[i] = 130;
    V[i] = R() * 30 - 15;
    Z[i] = 0.55 + R() * 0.75;
  }
  const set = (k) => {
    o = O[k];
    press(
      btn,
      btn.find((b) => b.dataset.omen == k),
    );
    const t = $("[data-word]", el);
    if (t) t.textContent = t.dataset[k];
    pluck({ fair: 262, unsettled: 233, storm: 104 }[k], 0.12, 2);
    pluck({ fair: 392, unsettled: 277, storm: 110 }[k], 0.08, 2.2);
  };
  btn.forEach((b) => b.addEventListener("click", () => set(b.dataset.omen)));
  el.addEventListener("pointermove", (e) => (p = at(e, c)), { passive: true });
  el.addEventListener("pointerleave", () => (p = [-1e4, 0]));
  const cs = small ? 34 : 46;
  /* the words' right edge, and the flock's circuit in what is left */
  const copy = $("h2", el).parentElement;
  const keep = () =>
    Math.max(W * 0.37, copy.offsetLeft + copy.offsetWidth + 34);
  return {
    tick(dt, t) {
      if (c.clientWidth != W) [x, W, H, ink] = pen(c);
      for (const k in cur) cur[k] += (o[k] - cur[k]) * Math.min(1, dt * 1.6);
      const gw = Math.ceil(W / cs) + 4,
        gh = Math.ceil(H / cs) + 4,
        G = gw * gh,
        n = new Float32Array(G),
        u = new Float32Array(G),
        v = new Float32Array(G),
        mx = new Float32Array(G),
        my = new Float32Array(G);
      const id = (i) =>
        clamp(((Y[i] / cs) | 0) + 1, 0, gh - 1) * gw +
        clamp(((X[i] / cs) | 0) + 1, 0, gw - 1);
      for (let i = 0; i < N; i++) {
        const k = id(i);
        n[k]++;
        u[k] += U[i];
        v[k] += V[i];
        mx[k] += X[i];
        my[k] += Y[i];
      }
      const wall = keep(),
        from = wall / W + 0.02,
        ox = small ? 0.5 : (from + 0.9) / 2,
        span = small ? 0.3 : (0.9 - from) / 2 - 0.04,
        oy = small ? 0.6 : 0.44,
        path = (q, k) => [
          W * (ox + span * Math.sin(q) + 0.04 * Math.sin(q * 2.3 + k)),
          H * (oy + (small ? 0.08 : 0.19) * Math.sin(q * 1.62 + 1 + k * 2)),
        ],
        wide = (small ? 26 : 52) * (1 + cur.tw * 0.25),
        K = cur.n > 2.5 ? 3 : cur.n > 1.5 ? 2 : 1;
      clock += dt * (0.17 + cur.tw * 0.04) * (CALM ? 0 : 1);
      x.clearRect(0, 0, W, H);
      x.fillStyle = ink;
      x.beginPath();
      const st = Math.min(dt, 0.03);
      for (let i = 0; i < N; i++) {
        const k = id(i),
          m = n[k],
          g0 = i % K,
          ph = clock + g0 * 2.1 - lag[i] * (K > 1 ? 1.2 : 2.3),
          a0 = path(ph, g0),
          a1 = path(ph + 0.03, g0),
          hh = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) + 0.01,
          sw =
            lat[i] *
            wide *
            (0.25 +
              Math.sin(clamp(lag[i], 0, 1) * Math.PI) *
                (1 + 0.45 * Math.sin(clock * 4 - lag[i] * 5)));
        let ax = 0,
          ay = 0;
        const dx = a0[0] - ((a1[1] - a0[1]) / hh) * sw - X[i],
          dy = a0[1] + ((a1[0] - a0[0]) / hh) * sw - Y[i],
          d = Math.hypot(dx, dy) + 1,
          pl = Math.min(d, 240) * 2.3 * cur.co;
        ax += (dx / d) * pl;
        ay += (dy / d) * pl;
        /* keep clear of the words */
        if (small ? Y[i] < H * 0.44 : X[i] < wall) {
          const f = small ? (H * 0.44 - Y[i]) * 9 : (wall - X[i]) * 9;
          small ? (ay += f) : (ax += f);
        }
        const lo = H - (small ? 215 : 150);
        if (Y[i] > lo) ay -= (Y[i] - lo) * 30;
        if (X[i] > W - 30) ax -= (X[i] - W + 30) * 12;
        if (X[i] < 30) ax += (30 - X[i]) * 12;
        if (Y[i] < 30) ay += (30 - Y[i]) * 14;
        ax += (u[k] / m - U[i]) * cur.al;
        ay += (v[k] / m - V[i]) * cur.al;
        const e = X[i] - mx[k] / m,
          g = Y[i] - my[k] / m,
          cr = Math.min(m, 26) * 0.38;
        ax += e * cr;
        ay += g * cr;
        ax += Math.sin(Y[i] * 0.011 + t * 0.6) * 50 * cur.tw;
        ay += Math.cos(X[i] * 0.009 - t * 0.5) * 50 * cur.tw;
        const hx = X[i] - p[0],
          hy = Y[i] - p[1],
          h2 = hx * hx + hy * hy;
        if (h2 < 26000) {
          const h = Math.sqrt(h2) + 1,
            f = (1 - h / 161) * 700;
          ax += (hx / h) * f;
          ay += (hy / h) * f;
        }
        U[i] += ax * st;
        V[i] += ay * st;
        const s = Math.hypot(U[i], V[i]) + 0.01,
          lim = cur.sp * (0.9 + Z[i] * 0.08),
          q = s > lim ? lim / s : s < lim * 0.82 ? (lim * 0.82) / s : 1;
        U[i] *= q;
        V[i] *= q;
        if (
          (Y[i] > lo + 20 && V[i] > 0) ||
          (small && Y[i] < H * 0.41 && V[i] < 0)
        )
          V[i] *= -0.7;
        if (!small && X[i] < wall - 12 && U[i] < 0) U[i] *= -0.7;
        if (!CALM) {
          X[i] += U[i] * st;
          Y[i] += V[i] * st;
        }
        if (i == 0) continue;
        const w = Math.hypot(U[i], V[i]) + 0.01,
          z = (0.6 + Z[i] * 0.6) * (small ? 0.9 : 1.05),
          C = (U[i] / w) * z,
          S = (V[i] / w) * z;
        x.moveTo(X[i] + 6 * C, Y[i] + 6 * S);
        x.lineTo(X[i] - 4 * C - 3.6 * S, Y[i] - 4 * S + 3.6 * C);
        x.lineTo(X[i] - 2 * C, Y[i] - 2 * S);
        x.lineTo(X[i] - 4 * C + 3.6 * S, Y[i] - 4 * S - 3.6 * C);
      }
      x.fill();
      dart(x, X[0], Y[0], Math.atan2(V[0], U[0]), small ? 1.6 : 2, GOLD);
    },
  };
};
