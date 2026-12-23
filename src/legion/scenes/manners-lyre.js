import {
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
  Plate,
  GOLD,
  at,
  gr,
  press,
} from "../engine";
/* The photograph has a black ground. Clear it from the edges inwards, so the
   dark in the hair and beard stays and only the ground goes. */
const cutout = (im) => {
  const c = document.createElement("canvas"),
    W = (c.width = im.width),
    H = (c.height = im.height),
    x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, W, H),
    px = d.data,
    seen = new Uint8Array(W * H),
    todo = [];
  const visit = (i) => {
    if (seen[i]) return;
    seen[i] = 1;
    if ((px[i * 4] * px[i * 4 + 3]) / 255 > 14) return;
    px[i * 4 + 3] = 0;
    todo.push(i);
  };
  for (let i = 0; i < W; i++) (visit(i), visit((H - 1) * W + i));
  for (let i = 0; i < H; i++) (visit(i * W), visit(i * W + W - 1));
  while (todo.length) {
    const i = todo.pop(),
      u = i % W;
    if (u) visit(i - 1);
    if (u < W - 1) visit(i + 1);
    if (i >= W) visit(i - W);
    if (i < W * (H - 1)) visit(i + W);
  }
  x.putImageData(d, 0, 0);
  return c;
};
/* ---------- one head, four manners ---------- */
export const manners = async (el) => {
  const c = $("canvas", el),
    P = new Plate(c),
    im = cutout(await load(c.dataset.src)),
    small = P.W < 700,
    h = Math.min(P.H * 0.97, (P.W * 0.98 * im.height) / im.width),
    w = (h * im.width) / im.height,
    ox = (P.W - w) / 2,
    oy = P.H - h,
    btn = $$("[data-manner]", el);
  P.push = 70;
  /* plum ink on stone, so it is the shadows that get engraved */
  const ground = { al: 1, inv: 1 };
  const stip = (px, W, H, o) => {
    const [L, M] = lum(px, W * H, o.al),
      s = [],
      k = o.sep * 2;
    for (let y = 0, r = 0; y < H; y += k * 0.87, r++)
      for (let x = ((r % 2) * k) / 2; x < W; x += k) {
        const X = clamp(x + (R() - 0.5) * k * 0.55, 0, W - 1) | 0,
          Y = clamp(y + (R() - 0.5) * k * 0.55, 0, H - 1) | 0,
          i = Y * W + X;
        if (!M[i]) continue;
        const v = o.inv ? 1 - L[i] : L[i];
        const t = Math.pow(clamp((v - 0.08) / 0.86, 0, 1), 1.25);
        if (R() < t * 1.15 + 0.03) s.push(X / 2, Y / 2, 0.8, 0.7 + t * 1.7);
      }
    return s;
  };
  const sc = small ? 0.88 : 1,
    make = {
      swell: () => [
        strokes(im, w, h, ox, oy, {
          ...ground,
          sep: 3 * sc,
          seg: 4.4 * sc,
          maxw: 2.9 * sc,
          bend: 20,
          ang: 0.5,
        }),
        2.6 * sc,
      ],
      contour: () => [
        strokes(
          im,
          w,
          h,
          ox,
          oy,
          { ...ground, sep: 2.7 * sc, seg: 4.4 * sc, maxw: 2.3 * sc },
          contour,
        ),
        2.5 * sc,
      ],
      mosaic: () => [
        strokes(
          im,
          w,
          h,
          ox,
          oy,
          {
            ...ground,
            sep: 6.4 * sc,
            seg: 6.6 * sc,
            maxw: 5.5 * sc,
            minw: 0.9,
            gam: 0.95,
            field: 14,
            min: 0.05,
          },
          contour,
        ),
        2.55 * sc,
      ],
      stipple: () => [
        strokes(im, w, h, ox, oy, { ...ground, sep: 3 * sc }, stip),
        0.75,
      ],
    };
  const made = {};
  let k = 0,
    half = 2.6;
  const ks = btn.map((b) => b.dataset.manner);
  const go = (m) => {
    const [s, hf] = made[m] || (made[m] = make[m]());
    half = hf;
    P.order(s, {
      delay: (x, y) => ((y - oy) / h) * 0.4 + R() * 0.1,
      from: () => [ox + R() * w, P.H + 20, 0, 0],
    });
    k = ks.indexOf(m);
    press(btn, btn[k]);
  };
  go("swell");
  btn.forEach((b) =>
    b.addEventListener("click", (e) => {
      go(b.dataset.manner);
      chime(e);
    }),
  );
  c.addEventListener("click", (e) => {
    go(ks[(k + 1) % ks.length]);
    chime(e);
  });
  return {
    tick(dt) {
      if (Math.abs(P.half - half) > 0.02) {
        P.half += (half - P.half) * Math.min(1, dt * 3);
        P.dirty = 1;
      }
      P.tick(dt);
    },
  };
};

/* ---------- the lyre ---------- */
export const lyre = async (el) => {
  const c = $("canvas", el),
    P = new Plate(c),
    W = P.W,
    H = P.H,
    s = Math.min(W / 520, H / 560),
    X = (u) => W / 2 + u * s,
    Y = (v) => H / 2 + (v - 280) * s;
  P.push = 0;
  const horn = (x, sd) => {
    const p = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60,
        xx =
          sd *
          (86 +
            Math.sin(t * Math.PI * 1.05) * 92 -
            t * t * 22 +
            (t > 0.8 ? Math.pow((t - 0.8) * 5, 1.6) * 34 : 0)),
        yy = 430 - t * 372;
      p.push([xx, yy, 46 - 24 * t]);
    }
    for (let k = -9; k <= 9; k++) {
      const u = k / 9,
        v = 0.12 + 0.88 * Math.pow(clamp(1 - Math.abs(u + 0.28), 0, 1), 1.1);
      x.strokeStyle = gr(v);
      x.lineWidth = 2.6;
      x.beginPath();
      p.forEach(([a, b, w], i) => {
        const n = p[Math.min(60, i + 1)],
          m = p[Math.max(0, i - 1)],
          dx = n[0] - m[0],
          dy = n[1] - m[1],
          l = Math.hypot(dx, dy);
        x[i ? "lineTo" : "moveTo"](
          a - (dy / l) * u * w * 0.62,
          b + (dx / l) * u * w * 0.62,
        );
      });
      x.stroke();
    }
  };
  const S = strokes(
    (x) => {
      x.save();
      x.translate(W / 2, Y(0));
      x.scale(s, s);
      horn(x, 1);
      horn(x, -1);
      const bg = x.createLinearGradient(0, 86, 0, 112);
      bg.addColorStop(0, gr(1));
      bg.addColorStop(1, gr(0.24));
      x.fillStyle = bg;
      x.beginPath();
      x.roundRect(-206, 84, 412, 24, 12);
      x.fill();
      for (const q of [-206, 206]) {
        const g = x.createRadialGradient(q - 5, 90, 2, q, 96, 20);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, gr(0.2));
        x.fillStyle = g;
        x.beginPath();
        x.arc(q, 96, 19, 0, TAU);
        x.fill();
      }
      const g = x.createRadialGradient(-46, 420, 10, 0, 450, 170);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.5, gr(0.62));
      g.addColorStop(1, gr(0.12));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(-128, 404);
      x.bezierCurveTo(-150, 470, -96, 548, 0, 548);
      x.bezierCurveTo(96, 548, 150, 470, 128, 404);
      x.bezierCurveTo(70, 384, -70, 384, -128, 404);
      x.fill();
      x.strokeStyle = gr(0.05);
      x.lineWidth = 3;
      for (const [a, b] of [
        [0, 0],
        [-62, -6],
        [62, -6],
      ]) {
        x.beginPath();
        for (let k = 0; k <= 6; k++) {
          const t = (k / 6) * TAU + 0.52;
          x[k ? "lineTo" : "moveTo"](
            a + Math.cos(t) * 30,
            470 + b + Math.sin(t) * 34,
          );
        }
        x.stroke();
      }
      x.fillStyle = gr(1);
      x.beginPath();
      x.roundRect(-74, 424, 148, 11, 5);
      x.fill();
      x.restore();
    },
    W,
    H,
    0,
    0,
    {
      sep: 2.7,
      seg: 4,
      maxw: 2.7,
      bend: 8,
      blur: 4,
      ang: -0.6,
      inv: 1,
      min: 0,
      lo: 0,
      hi: 1.05,
    },
  );
  P.order(S, {
    from: () => [R() * W, -30, 0, 0],
    delay: (x, y) => (1 - y / H) * 0.35 + R() * 0.2,
  });
  const q = [196, 220, 261.6, 293.7, 349.2, 392, 440].map((f, i) => ({
    x: X((i - 3) * 19),
    b: X((i - 3) * 17),
    a: 0,
    t: 0,
    f,
  }));
  let lx = null;
  const hit = (g, v) => {
    g.a = clamp(v, 5, 15) * s;
    g.t = 0;
    pluck(g.f, 0.13, 1.9);
  };
  c.addEventListener(
    "pointermove",
    (e) => {
      const [a, b] = at(e, c);
      if (lx != null && b > Y(100) && b < Y(430))
        for (const g of q)
          if ((lx - g.x) * (a - g.x) < 0) hit(g, Math.abs(a - lx) * 0.8);
      lx = a;
    },
    { passive: true },
  );
  c.addEventListener("pointerleave", () => (lx = null));
  c.addEventListener("pointerdown", (e) => {
    const [a] = at(e, c),
      g = q.reduce((p, g) => (Math.abs(g.x - a) < Math.abs(p.x - a) ? g : p));
    if (Math.abs(g.x - a) < 60) hit(g, 12);
  });
  const strum = $("[data-strum]", el);
  if (strum)
    strum.addEventListener("click", () =>
      [0, 2, 3, 4, 6].forEach((k, i) =>
        setTimeout(() => hit(q[k], 12), i * 110),
      ),
    );
  let still = false;
  let strung = 0; // the strings go on once the frame is nearly there
  return {
    tick(dt) {
      P.step(dt);
      const full = 1 + (q.length - 1) * 0.1;
      const framed = P.moving < S.length / 4 / 16;
      const live =
        q.some((g) => g.a > 0) || P.moving > 0 || (framed && strung < full);
      if (framed) strung = Math.min(full, strung + dt / 0.45);
      if (!live && still) return;
      still = !live;
      P.draw();
      const x = P.x,
        n = 30,
        y0 = Y(100),
        y1 = Y(428);
      const z = 0.72 * Math.max(0.8, s);
      q.forEach((g, gi) => {
        g.t += dt;
        g.a *= Math.exp(-dt * 1.9);
        if (g.a < 0.2) g.a = 0;
        const reach = clamp(strung - gi * 0.1, 0, 1) * n;
        if (!reach) return;
        x.beginPath();
        x.fillStyle = gi == 3 ? GOLD : P.ink;
        for (let i = 0; i <= reach; i++) {
          const u = i / n,
            v = Math.sin(u * Math.PI),
            o =
              g.a *
              (v * Math.sin(g.t * 22 + gi) +
                0.3 * Math.sin(u * TAU) * Math.sin(g.t * 41)),
            XX = g.x + (g.b - g.x) * u + o,
            YY = y0 + (y1 - y0) * u,
            an =
              Math.PI / 2 -
              Math.cos(u * Math.PI) * g.a * Math.sin(g.t * 22 + gi) * 0.012,
            C = Math.cos(an) * z,
            Q = Math.sin(an) * z;
          x.moveTo(XX + 7 * C, YY + 7 * Q);
          x.lineTo(XX - 5 * C - 3 * Q, YY - 5 * Q + 3 * C);
          x.lineTo(XX - 3 * C, YY - 3 * Q);
          x.lineTo(XX - 5 * C + 3 * Q, YY - 5 * Q - 3 * C);
        }
        x.fill();
      });
    },
  };
};
