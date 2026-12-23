const D = document,
  CALM = matchMedia("(prefers-reduced-motion:reduce)").matches,
  DPR = Math.min(2, window.devicePixelRatio || 1),
  TAU = Math.PI * 2,
  R = Math.random,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const $ = (s, r) => (r || D).querySelector(s),
  $$ = (s, r) => [...(r || D).querySelectorAll(s)];
/* sound: only after a click */
let ac;
const pluck = (f, g = 0.12, d = 1.1) => {
  if (!ac) return;
  const n = ac.currentTime,
    o = ac.createOscillator(),
    p = ac.createOscillator(),
    a = ac.createGain(),
    l = ac.createBiquadFilter();
  o.type = "triangle";
  p.type = "sine";
  o.frequency.value = f;
  p.frequency.value = f * 2.003;
  l.type = "lowpass";
  l.frequency.setValueAtTime(f * 9, n);
  l.frequency.exponentialRampToValueAtTime(f * 1.5, n + d);
  a.gain.setValueAtTime(0, n);
  a.gain.linearRampToValueAtTime(g, n + 0.004);
  a.gain.exponentialRampToValueAtTime(0.0006, n + d);
  o.connect(l);
  p.connect(l);
  l.connect(a);
  a.connect(ac.destination);
  o.start(n);
  p.start(n);
  o.stop(n + d);
  p.stop(n + d);
};
addEventListener(
  "pointerdown",
  () => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  },
  { capture: true },
);
/* Clicks play a tune. Four chords go round, a bar of four notes each. Where you
   click picks the register and pressing again walks up the chord, so clicks in
   any order stay in key. */
const CHORDS = [
  [146.8, [220, 293.7, 329.6, 349.2, 440, 523.3, 587.3, 659.3]], // D minor 9
  [116.5, [233.1, 293.7, 349.2, 440, 466.2, 587.3, 698.5, 880]], // B flat major 7
  [174.6, [261.6, 349.2, 392, 440, 523.3, 698.5, 784, 880]], // F add 9
  [130.8, [261.6, 293.7, 329.6, 392, 523.3, 587.3, 659.3, 784]], // C add 9
];
const FIGURE = [0, 2, 1, 3];
let beat = 0,
  struck = 0;
/* pass the click to place the note; a keyboard press sits in the middle */
const chime = (e) => {
  if (!ac) return;
  if (ac.state == "suspended") ac.resume();
  // after a pause the tune starts from the top
  if (ac.currentTime - struck > 5) beat = 0;
  struck = ac.currentTime;
  const [bass, notes] = CHORDS[Math.floor(beat / 4) % CHORDS.length];
  const step = beat++ % 4;
  const place =
    e && e.clientX ? clamp(Math.floor((e.clientX / innerWidth) * 5), 0, 4) : 2;
  pluck(notes[place + FIGURE[step]], 0.1, 1.7);
  if (!step) pluck(bass, 0.08, 2.4);
};
/* image to strokes */
function soft(A, W, H, r) {
  const N = W * H,
    T = new Float32Array(N),
    B = new Float32Array(N),
    k = 1 / (2 * r + 1);
  for (let p = 0; p < 2; p++) {
    const S = p ? B : A;
    for (let y = 0; y < H; y++) {
      let s = 0;
      for (let x = -r; x <= r; x++) s += S[y * W + clamp(x, 0, W - 1)];
      for (let x = 0; x < W; x++) {
        T[y * W + x] = s * k;
        s +=
          S[y * W + Math.min(W - 1, x + r + 1)] - S[y * W + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += T[clamp(y, 0, H - 1) * W + x];
      for (let y = 0; y < H; y++) {
        B[y * W + x] = s * k;
        s +=
          T[Math.min(H - 1, y + r + 1) * W + x] - T[Math.max(0, y - r) * W + x];
      }
    }
  }
  return B;
}
function lum(px, N, al) {
  const L = new Float32Array(N),
    M = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const v = (px[i * 4] * px[i * 4 + 3]) / 255;
    M[i] = al ? px[i * 4 + 3] > 120 : v > 12 ? 1 : 0;
    L[i] = M[i] ? (al ? v / 255 : Math.max(0, (v - 24) / 231)) : 0;
  }
  return [L, M];
}
const ink = (o, v) => {
  let t = o.inv ? 1 - v : v;
  return clamp((t - o.lo) / (o.hi - o.lo), 0, 1);
};
/* after Claude Mellan, 1649: parallel lines that only bend and swell */
function swell(px, W, H, o) {
  o = Object.assign(
    {
      sep: 3.1,
      seg: 4.5,
      ss: 2,
      ang: -0.35,
      bend: 22,
      min: 0.08,
      maxw: 3,
      minw: 0.2,
      gam: 1.3,
      lo: 0.1,
      hi: 1,
      inv: 0,
      blur: 10,
    },
    o,
  );
  const N = W * H,
    [L, M] = lum(px, N, o.al),
    S = soft(L, W, H, o.blur),
    c = Math.cos(o.ang),
    s = Math.sin(o.ang),
    out = [],
    Q = Math.hypot(W, H) / 2 + 40,
    B = o.bend * o.ss;
  for (let v = -Q; v < Q; v += o.sep * o.ss) {
    let a = null,
      b;
    for (let u = -Q; u < Q; u += o.seg * o.ss) {
      const x0 = W / 2 + u * c - v * s,
        y0 = H / 2 + u * s + v * c,
        z = S[(clamp(y0, 0, H - 1) | 0) * W + (clamp(x0, 0, W - 1) | 0)] * B,
        x = x0 + z * s,
        y = y0 - z * c;
      if (a != null) {
        const mx = (x + a) / 2,
          my = (y + b) / 2;
        if (mx > 0 && my > 0 && mx < W && my < H) {
          const i = (my | 0) * W + (mx | 0);
          if (M[i]) {
            const t = ink(o, L[i]);
            if (t >= o.min)
              out.push(
                mx / o.ss,
                my / o.ss,
                Math.atan2(y - b, x - a),
                o.minw + (o.maxw - o.minw) * Math.pow(t, o.gam),
              );
          }
        }
      }
      a = x;
      b = y;
    }
  }
  return out;
}
/* lines that follow the form */
function contour(px, W, H, o) {
  o = Object.assign(
    {
      sep: 2.05,
      seg: 4,
      ss: 2,
      min: 0.07,
      maxw: 1.75,
      minw: 0.25,
      gam: 1.15,
      lo: 0.1,
      hi: 1,
      inv: 0,
      blur: 3,
      field: 10,
      base: 0.6,
    },
    o,
  );
  const N = W * H,
    [L, M] = lum(px, N),
    S = soft(L, W, H, o.blur),
    a = new Float32Array(N),
    b = new Float32Array(N),
    c = new Float32Array(N);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!M[i] || !M[i - 2] || !M[i + 2] || !M[i - W] || !M[i + W]) continue;
      const gx = S[i + 1] - S[i - 1],
        gy = S[i + W] - S[i - W];
      a[i] = gx * gx;
      b[i] = gx * gy;
      c[i] = gy * gy;
    }
  const A = soft(a, W, H, o.field),
    B = soft(b, W, H, o.field),
    C = soft(c, W, H, o.field),
    e = 6e-5,
    bx = Math.cos(2 * o.base) * e,
    by = Math.sin(2 * o.base) * e;
  const dir = (x, y) => {
      const i = (y | 0) * W + (x | 0);
      return Math.atan2(-2 * B[i] + by, C[i] - A[i] + bx) / 2;
    },
    occ = new Uint8Array(N),
    out = [],
    r = o.sep * o.ss * 0.9,
    ri = Math.ceil(r),
    st = 1.5,
    k = Math.max(2, Math.round((o.seg * o.ss) / st));
  const ok = (x, y) =>
    x > 1 &&
    y > 1 &&
    x < W - 2 &&
    y < H - 2 &&
    M[(y | 0) * W + (x | 0)] &&
    !occ[(y | 0) * W + (x | 0)];
  for (let q = 0; q < N; q++) {
    const sx = q % W,
      sy = (q / W) | 0;
    if (!ok(sx, sy)) continue;
    const h = [[], []];
    for (let s = 0; s < 2; s++) {
      let x = sx,
        y = sy,
        t = dir(x, y) + (s ? Math.PI : 0),
        n = 0;
      while (ok(x, y) && n++ < 900) {
        h[s].push(x, y, t);
        let d = dir(x, y);
        while (d - t > Math.PI / 2) d -= Math.PI;
        while (d - t < -Math.PI / 2) d += Math.PI;
        if (Math.abs(d - t) > 0.5) break;
        t = d;
        x += Math.cos(t) * st;
        y += Math.sin(t) * st;
      }
    }
    const p = [];
    for (let i = h[1].length - 3; i > 0; i -= 3)
      p.push(h[1][i], h[1][i + 1], h[1][i + 2] + Math.PI);
    for (const v of h[0]) p.push(v);
    const n = p.length / 3;
    if (n * st < 3 * o.ss) continue;
    for (let i = 0; i < n; i++)
      for (let v = -ri; v <= ri; v++)
        for (let u = -ri; u <= ri; u++)
          if (u * u + v * v <= r * r) {
            const xx = (p[i * 3] + u) | 0,
              yy = (p[i * 3 + 1] + v) | 0;
            if (xx >= 0 && yy >= 0 && xx < W && yy < H) occ[yy * W + xx] = 1;
          }
    for (let i = 0; i < n; i += k) {
      const m = Math.min(n - 1, i + (k >> 1)),
        x = p[m * 3],
        y = p[m * 3 + 1],
        t = ink(o, L[(y | 0) * W + (x | 0)]);
      if (t >= o.min)
        out.push(
          x / o.ss,
          y / o.ss,
          p[m * 3 + 2],
          o.minw + (o.maxw - o.minw) * Math.pow(t, o.gam),
        );
    }
  }
  return out;
}
const imgs = {};
const load = (s) =>
  imgs[s] ||
  (imgs[s] = new Promise((k, x) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => k(i);
    i.onerror = x;
    i.src = s;
  }));
/* an image, or draw(ctx,w,h) in grey on nothing, becomes a list of strokes placed at ox,oy */
function strokes(src, w, h, ox, oy, o, f = swell) {
  const ss = (o && o.ss) || 2,
    c = D.createElement("canvas");
  w = Math.max(8, Math.round(w));
  h = Math.max(8, Math.round(h));
  c.width = w * ss;
  c.height = h * ss;
  const x = c.getContext("2d", { willReadFrequently: true });
  if (typeof src == "function") {
    x.scale(ss, ss);
    src(x, w, h);
  } else x.drawImage(src, 0, 0, w * ss, h * ss);
  const s = f(
    x.getImageData(0, 0, w * ss, h * ss).data,
    w * ss,
    h * ss,
    o || {},
  );
  for (let i = 0; i < s.length; i += 4) {
    s[i] += ox;
    s[i + 1] += oy;
  }
  return s;
}
const ARR = 10; /* width of 10 or more means: hold as an arrowhead of size width-10 */
class Plate {
  constructor(c) {
    this.c = c;
    this.x = c.getContext("2d");
    this.n = 0;
    this.p = { x: -1e4, y: -1e4, on: 0 };
    this.moving = 0;
    this.half = 2.6;
    this.size = 1.17; // of an agent in flight
    this.push = 95;
    this.fit();
    const host = c.closest("[data-host]") || c;
    host.addEventListener(
      "pointermove",
      (e) => {
        const r = c.getBoundingClientRect(),
          k = this.W / r.width;
        this.p.x = (e.clientX - r.left) * k;
        this.p.y = (e.clientY - r.top) * k;
        this.p.on =
          e.target.closest("a,button,input") && !e.target.closest("[data-toss]")
            ? 0
            : 1;
        if (!this.p.on) this.p.x = -1e4;
      },
      { passive: true },
    );
    host.addEventListener("pointerleave", () => {
      this.p.on = 0;
      this.p.x = -1e4;
    });
  }
  fit() {
    const c = this.c;
    this.W = c.clientWidth;
    this.H = c.clientHeight;
    c.width = this.W * DPR;
    c.height = this.H * DPR;
    this.ink = getComputedStyle(c).color;
  }
  grow(n, at) {
    const f = (k, T = Float32Array) => {
      const a = new T(n);
      if (this[k]) a.set(this[k]);
      this[k] = a;
    };
    const o = this.n;
    ["X", "Y", "VX", "VY", "A", "w", "TX", "TY", "TA", "TW", "DL", "K"].forEach(
      (k) => f(k),
    );
    f("S", Uint8Array);
    f("nx", Int32Array);
    for (let i = o; i < n; i++) {
      const q = at ? at(i, n) : [R() * this.W, R() * this.H, 0];
      this.X[i] = q[0];
      this.Y[i] = q[1];
      this.A[i] = q[2] || 0;
      this.w[i] = q[3] || 0;
      this.K[i] = R() * 2 - 1;
    }
    this.n = n;
  }
  /* give every agent a post */
  order(s, o = {}) {
    const m = s.length / 4;
    if (!m) return;
    if (m > this.n) this.grow(m, o.from);
    const n = this.n,
      ks = (a, b) => Math.floor(a / 26) * 1e5 + b,
      ia = [...Array(n).keys()],
      ib = [...Array(n).keys()].map((i) => i % m);
    if (!o.keep) {
      const ka = new Float64Array(n),
        kb = new Float64Array(m);
      for (let i = 0; i < n; i++) ka[i] = ks(this.X[i], this.Y[i]);
      for (let i = 0; i < m; i++) kb[i] = ks(s[i * 4], s[i * 4 + 1]);
      ia.sort((a, b) => ka[a] - ka[b]);
      const ob = [...Array(m).keys()].sort((a, b) => kb[a] - kb[b]);
      for (let i = 0; i < n; i++) ib[i] = ob[Math.floor((i * m) / n)];
    }
    let last = -1;
    for (let j = 0; j < n; j++) {
      const i = ia[j],
        t = ib[j];
      this.TX[i] = s[t * 4];
      this.TY[i] = s[t * 4 + 1];
      this.TA[i] = s[t * 4 + 2];
      this.TW[i] = t === last ? 0 : s[t * 4 + 3];
      last = t;
      this.DL[i] = o.delay ? o.delay(this.X[i], this.Y[i], i) : R() * 0.25;
      this.S[i] = 1;
    }
    this.count = m;
    if (o.now || CALM) for (let i = 0; i < n; i++) this.rest(i);
  }
  rest(i) {
    this.X[i] = this.TX[i];
    this.Y[i] = this.TY[i];
    this.A[i] = this.TA[i];
    this.w[i] = this.TW[i];
    this.VX[i] = this.VY[i] = 0;
    this.S[i] = 0;
  }
  step(dt) {
    const { X, Y, VX, VY, A, w, TX, TY, TA, TW, DL, K, S, n, p } = this,
      r2 = this.push * this.push;
    let mv = 0;
    if (p.on && this.push)
      for (let i = 0; i < n; i++) {
        const dx = X[i] - p.x,
          dy = Y[i] - p.y,
          q = dx * dx + dy * dy;
        if (q < r2) {
          const d = Math.sqrt(q) + 0.01,
            f = (1 - d / this.push) * 900 * dt;
          VX[i] += ((dx / d) * 0.75 - (dy / d) * 0.8) * f;
          VY[i] += ((dy / d) * 0.75 + (dx / d) * 0.8) * f;
          S[i] = 1;
          if (DL[i] < 0.05) DL[i] = 0;
        }
      }
    for (let i = 0; i < n; i++) {
      if (!S[i]) continue;
      mv++;
      if (DL[i] > 0) {
        DL[i] -= dt;
        continue;
      }
      if (w[i] >= ARR && TW[i] < ARR) w[i] = 1.3;
      const dx = TX[i] - X[i],
        dy = TY[i] - Y[i],
        d = Math.hypot(dx, dy),
        sp = Math.min(520 + K[i] * 90, d * 3.8 + 8),
        b = K[i] * 0.3 * Math.min(1, d / 260),
        c = Math.cos(b),
        s = Math.sin(b),
        ux = dx / (d + 0.001),
        uy = dy / (d + 0.001),
        k = Math.min(1, dt * (d < 150 ? 12 : 4.5));
      VX[i] += ((ux * c - uy * s) * sp - VX[i]) * k;
      VY[i] += ((ux * s + uy * c) * sp - VY[i]) * k;
      X[i] += VX[i] * dt;
      Y[i] += VY[i] * dt;
      const v = Math.hypot(VX[i], VY[i]);
      if (d < 0.8 && v < 26) {
        this.rest(i);
        continue;
      }
      if (d > 16) {
        const h = Math.atan2(VY[i], VX[i]);
        let q = h - A[i];
        q = Math.atan2(Math.sin(q), Math.cos(q));
        A[i] += q * Math.min(1, dt * 7);
        w[i] += (1.3 - w[i]) * Math.min(1, dt * 8);
      } else {
        let q = TA[i] - A[i];
        if (TW[i] < ARR) {
          q = Math.atan2(Math.sin(2 * q), Math.cos(2 * q)) / 2;
        } else q = Math.atan2(Math.sin(q), Math.cos(q));
        A[i] += q * Math.min(1, dt * 13);
        w[i] += ((TW[i] >= ARR ? 1 : TW[i]) - w[i]) * Math.min(1, dt * 9);
      }
    }
    this.moving = mv;
  }
  draw() {
    const { x, X, Y, VX, VY, A, w, S, n, nx, W, H } = this;
    x.setTransform(DPR, 0, 0, DPR, 0, 0);
    x.clearRect(0, 0, W, H);
    x.strokeStyle = x.fillStyle = this.ink;
    const hd = this.hd || (this.hd = new Int32Array(24));
    hd.fill(-1);
    const fl = this.flip,
      fc = fl ? Math.cos(fl.a) : 1,
      fx = fl ? fl.x : 0;
    const h = this.half;
    x.beginPath();
    let any = 0;
    for (let i = 0; i < n; i++) {
      const q = w[i];
      if (q < 0.06) continue;
      const f = S[i] && this.DL[i] <= 0 && VX[i] * VX[i] + VY[i] * VY[i] > 5200;
      if (f || q >= ARR || (S[i] && this.TW[i] >= ARR)) {
        const z =
            q >= ARR
              ? q - ARR
              : this.TW[i] >= ARR && !f
                ? this.TW[i] - ARR
                : this.size,
          c = Math.cos(A[i]) * z,
          s = Math.sin(A[i]) * z,
          a = X[i],
          b = Y[i];
        x.moveTo(a + 6 * c, b + 6 * s);
        x.lineTo(a - 4 * c - 3.6 * s, b - 4 * s + 3.6 * c);
        x.lineTo(a - 2 * c, b - 2 * s);
        x.lineTo(a - 4 * c + 3.6 * s, b - 4 * s - 3.6 * c);
        any = 1;
        continue;
      }
      const k = Math.min(23, (q * 4.2) | 0);
      nx[i] = hd[k];
      hd[k] = i;
    }
    if (any) x.fill();
    for (let k = 0; k < 24; k++) {
      let i = hd[k];
      if (i < 0) continue;
      x.lineWidth = (k + 0.5) / 4.2;
      x.beginPath();
      for (; i >= 0; i = nx[i]) {
        const c = Math.cos(A[i]) * h * fc,
          s = Math.sin(A[i]) * h,
          a = fl ? fx + (X[i] - fx) * fc : X[i],
          b = Y[i];
        x.moveTo(a - c, b - s);
        x.lineTo(a + c, b + s);
      }
      x.stroke();
    }
  }
  /* a shock from one point */
  blast(px, py, r = 240, f = 420) {
    for (let i = 0; i < this.n; i++) {
      const dx = this.X[i] - px,
        dy = this.Y[i] - py,
        d = Math.hypot(dx, dy) + 0.1;
      if (d < r) {
        const k = (1 - d / r) * f;
        this.VX[i] += (dx / d) * k;
        this.VY[i] += (dy / d) * k;
        this.S[i] = 1;
        this.DL[i] = d / 520;
      }
    }
  }
  tick(dt) {
    this.step(dt);
    this.fr = (this.fr || 0) + 1;
    if (
      this.moving > 40 ||
      this.p.on ||
      this.flip ||
      this.dirty ||
      (this.fr % 3 == 0 && (this.moving || this.was))
    ) {
      this.draw();
      this.was = this.moving;
      this.dirty = 0;
    }
  }
}
const dart = (x, a, b, t, z, f) => {
  const c = Math.cos(t) * z,
    s = Math.sin(t) * z;
  x.beginPath();
  x.moveTo(a + 6 * c, b + 6 * s);
  x.lineTo(a - 4 * c - 3.6 * s, b - 4 * s + 3.6 * c);
  x.lineTo(a - 2 * c, b - 2 * s);
  x.lineTo(a - 4 * c + 3.6 * s, b - 4 * s - 3.6 * c);
  x.closePath();
  x.fillStyle = f;
  x.fill();
};
const css = getComputedStyle(D.documentElement),
  ROMAN = css.getPropertyValue("--font-roman").trim() || "serif",
  GOLD = css.getPropertyValue("--color-leaf").trim() || "gold";
const at = (e, c) => {
  const r = c.getBoundingClientRect(),
    k = c.clientWidth / r.width;
  return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
};
const box = (el, c) => {
  const a = el.getBoundingClientRect(),
    b = c.getBoundingClientRect(),
    k = c.clientWidth / b.width;
  return {
    x: (a.left - b.left) * k,
    y: (a.top - b.top) * k,
    w: a.width * k,
    h: a.height * k,
  };
};
const pen = (c) => {
  const x = c.getContext("2d"),
    W = c.clientWidth,
    H = c.clientHeight;
  c.width = W * DPR;
  c.height = H * DPR;
  x.setTransform(DPR, 0, 0, DPR, 0, 0);
  return [x, W, H, getComputedStyle(c).color];
};
const gr = (v) => {
  v = (clamp(v, 0, 1) * 255) | 0;
  return `rgb(${v},${v},${v})`;
};
const press = (list, b) =>
  list.forEach((x) => x.setAttribute("aria-pressed", x === b));

export {
  D,
  CALM,
  TAU,
  R,
  clamp,
  $,
  $$,
  pluck,
  chime,
  lum,
  swell,
  contour,
  load,
  strokes,
  ARR,
  Plate,
  dart,
  ROMAN,
  GOLD,
  at,
  box,
  pen,
  gr,
  press,
};
