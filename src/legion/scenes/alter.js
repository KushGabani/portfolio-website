import {
  CALM,
  TAU,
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
/* ---------- one lot of cloth, which is also the production graph ---------- */
const SAY = [
  "Raw cloth comes in and the lot gets its number.",
  "Part of the lot goes to an embroidery workshop on its own job slip.",
  "The rest goes to a stonework unit, tracked on a second slip.",
  "Both parts rejoin and the loose threads are trimmed.",
  "Finished stock is tagged by QR code, counted and costed.",
];
export const alter = async (el) => {
  const c = $("canvas", el),
    tags = $$("[data-stage]", el),
    say = $("[data-say]", el),
    rest = say.textContent;
  let x,
    W,
    H,
    ink,
    bg,
    small,
    L,
    hot = -1,
    pin = -1,
    off = 0,
    lot = 0.1,
    dirty = 1;
  const ease = (u) => {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  };
  const P = (u, v) => (small ? [v, u] : [u, v]);
  const build = () => {
    [x, W, H, ink] = pen(c);
    bg = getComputedStyle(c).backgroundColor;
    small = W < 700;
    const l = small ? 800 : 1440,
      cr = small ? 390 : 540,
      sc = W / l;
    L = small
      ? { l: 800, mid: 195, main: 150, strip: 88, off: 94 }
      : { l: 1440, mid: 262, main: 170, strip: 100, off: 118 };
    L.sc = small ? Math.min(W / 390, H / 800) : Math.min(W / 1440, H / 540);
    const f = [0.05, 0.21, 0.32, 0.6, 0.71, 0.855, 0.965];
    L.f = f.map((v) => v * L.l);
    dirty = 1;
    /* tags hang beside their stretch of cloth */
    const at = small
      ? [
          [0.12, 348],
          [0.4, 194],
          [0.52, 196],
          [0.71, 328],
          [0.855, 330],
        ]
      : [
          [0.125, 466],
          [0.465, 4],
          [0.465, 466],
          [0.725, 466],
          [0.91, 466],
        ];
    tags.forEach((t, i) => {
      const [u, v] = at[i],
        [X, Y] = P(u * L.l, v),
        ox = (W - (small ? 390 : 1440) * L.sc) / 2;
      t.style.left = clamp(ox + X * L.sc, 62, W - 62) + "px";
      t.style.top = Y * L.sc + "px";
      t.at = [u * L.l, v];
    });
  };
  /* ribbons: centre and width as a function of u */
  const ribbons = () => {
    const [a, b, d, e, f, g] = L.f,
      M = L.mid,
      m = L.main,
      s = L.strip,
      o = L.off,
      q = m / 4;
    const br = (sg) => ({
      from: b,
      to: f,
      c: (u) => {
        const up = ease((u - b) / (d - b)),
          dn = ease((u - e) / (f - e)),
          k = up * (1 - dn);
        return M + sg * (q + (o - q) * k);
      },
      w: (u) => {
        const k = ease((u - b) / (d - b)) * (1 - ease((u - e) / (f - e)));
        return m / 2 + (s - m / 2) * k;
      },
    });
    return [
      { from: a, to: b, c: () => M, w: () => m },
      br(-1),
      br(1),
      { from: f, to: g, c: () => M, w: () => m },
    ];
  };
  const fold = (u) => Math.sin(u / 47 + 1.3 * Math.sin(u / 131));
  const pt = (r, u, v) => {
    const f = fold(u),
      w = r.w(u);
    return P(
      u +
        9 * Math.cos(u / 47 + 1.3 * Math.sin(u / 131)) * Math.sin(v * Math.PI),
      r.c(u) + (v - 0.5) * w + f * 9 + Math.sin(v * TAU + u / 60) * 2.5,
    );
  };
  const flower = (r, u, v, s) => {
    const [X, Y] = pt(r, u, v);
    x.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      x.moveTo(
        X + Math.cos(a) * s * 0.62 + s * 0.36,
        Y + Math.sin(a) * s * 0.62,
      );
      x.arc(
        X + Math.cos(a) * s * 0.62,
        Y + Math.sin(a) * s * 0.62,
        s * 0.36,
        0,
        TAU,
      );
    }
    x.fillStyle = bg;
    x.fill();
    x.stroke();
    x.beginPath();
    x.arc(X, Y, s * 0.26, 0, TAU);
    x.fillStyle = ink;
    x.fill();
  };
  const jewel = (r, u, v, s) => {
    const [X, Y] = pt(r, u, v);
    x.beginPath();
    x.moveTo(X, Y - s);
    x.lineTo(X + s, Y);
    x.lineTo(X, Y + s);
    x.lineTo(X - s, Y);
    x.closePath();
    x.fillStyle = bg;
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(X, Y - s * 0.45);
    x.lineTo(X + s * 0.45, Y);
    x.lineTo(X, Y + s * 0.45);
    x.lineTo(X - s * 0.45, Y);
    x.closePath();
    x.fillStyle = ink;
    x.fill();
  };
  const cloth = (r, ri, heavy) => {
    const a = r.from,
      b = r.to,
      hv = (u) => (heavy(ri, u) ? 1.9 : 1);
    /* body hides what runs behind */
    x.beginPath();
    for (let u = a; u <= b + 0.1; u += 6) x.lineTo(...pt(r, Math.min(u, b), 0));
    for (let u = b; u >= a - 0.1; u -= 6) x.lineTo(...pt(r, Math.max(u, a), 1));
    x.closePath();
    x.fillStyle = bg;
    x.fill();
    const B = Array.from({ length: 8 }, () => new Path2D()),
      sh = (u) => {
        const f = Math.cos(u / 47 + 1.3 * Math.sin(u / 131));
        return clamp(0.5 - 0.55 * f, 0, 1);
      },
      add = (p, q, w) => {
        const P2 = B[clamp((w * 3) | 0, 0, 7)];
        P2.moveTo(...p);
        P2.lineTo(...q);
      };
    /* warp along the cloth, weft across it */
    const n = Math.max(8, (r.w((a + b) / 2) / 6.5) | 0);
    for (let j = 1; j < n; j++) {
      const v = j / n;
      for (let u = a; u < b; u += 7) {
        const e = Math.min(b, u + 7);
        add(pt(r, u, v), pt(r, e, v), (0.18 + 0.5 * sh(u)) * hv(u));
      }
    }
    for (let u = a + ((((off - a) % 7) + 7) % 7); u < b; u += 7) {
      const s = sh(u);
      for (let j = 0; j < 8; j++)
        add(
          pt(r, u, j / 8),
          pt(r, u, (j + 1) / 8),
          (0.2 + 1.5 * s * s + (0.25 * Math.abs(j - 3.5)) / 3.5) * hv(u),
        );
    }
    x.strokeStyle = ink;
    B.forEach((p, i) => {
      x.lineWidth = (i + 1) / 3.6;
      x.stroke(p);
    });
    /* selvedge: a doubled edge */
    for (const [v, w] of [
      [0, 2.6],
      [0.035, 0.8],
      [0.965, 0.8],
      [1, 2.6],
    ]) {
      for (let u = a; u < b; u += 7) {
        x.lineWidth = w * (hv(u) > 1 ? 1.5 : 1);
        x.beginPath();
        x.moveTo(...pt(r, u, v));
        x.lineTo(...pt(r, Math.min(b, u + 7), v));
        x.stroke();
      }
    }
    /* what each workshop adds stays on the cloth */
    const from = L.f[1] + (L.f[3] - L.f[1]) * 0.52,
      sp = small ? 40 : 50;
    x.lineWidth = 1.2;
    const s = small ? 7 : 9;
    for (
      let u = a + ((((off - a) % sp) + sp) % sp),
        i = Math.floor((a - off) / sp);
      u < b;
      u += sp
    ) {
      const even = Math.round((u - off) / sp) & 1;
      if (u < from || u < a + 8 || u > b - 8) continue;
      const rows = ri == 3 ? [0.14, 0.34, 0.66, 0.86] : [0.3, 0.7];
      rows.forEach((v, k) => {
        const top = ri == 1 || (ri == 3 && k < 2),
          uu = u + ((k & 1) * sp) / 2;
        if (uu > b - 8) return;
        top ? flower(r, uu, v, s) : jewel(r, uu, v, s);
      });
    }
  };
  const roll = () => {
    const u = L.f[0],
      r = L.main / 2 + 6,
      M = L.mid;
    x.fillStyle = bg;
    x.strokeStyle = ink;
    const ell = (a, b, rx, ry) => {
      const [X, Y] = P(a, b);
      x.beginPath();
      x.ellipse(X, Y, small ? ry : rx, small ? rx : ry, 0, 0, TAU);
    };
    x.beginPath();
    [
      [u - 52, M - r],
      [u + 14, M - r],
      [u + 14, M + r],
      [u - 52, M + r],
    ].forEach((q, i) => x[i ? "lineTo" : "moveTo"](...P(...q)));
    x.closePath();
    x.fill();
    x.lineWidth = 2;
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(...P(u - 52, M + s * r));
      x.lineTo(...P(u + 14, M + s * r));
      x.stroke();
    }
    for (let k = -9; k <= 9; k++) {
      const v = M + r * Math.sin(((k / 9) * Math.PI) / 2);
      x.lineWidth = 0.4 + Math.abs(k) / 6;
      x.beginPath();
      x.moveTo(...P(u - 50, v));
      x.lineTo(...P(u + 12, v));
      x.stroke();
    }
    ell(u - 52, M, 24, r);
    x.fill();
    x.lineWidth = 2.2;
    x.stroke();
    x.lineWidth = 1;
    for (const k of [0.82, 0.64, 0.46, 0.28]) {
      ell(u - 52, M, 24 * k, r * k);
      x.stroke();
    }
    ell(u - 52, M, 4, 11);
    x.fillStyle = ink;
    x.fill();
  };
  const stack = () => {
    const a = L.f[5] - 6,
      b = L.f[6],
      m = L.main * 0.56,
      M = L.mid;
    x.strokeStyle = ink;
    for (let i = 5; i >= 0; i--) {
      const dv = i * 11,
        du = (i % 2) * 5,
        y = M - 30 + dv,
        q = [
          [a + du, y - m * 0.55],
          [b + du - 10, y - m * 0.55],
          [b + du, y + m * 0.45],
          [a + du + 8, y + m * 0.45],
        ];
      x.beginPath();
      q.forEach((p, j) => x[j ? "lineTo" : "moveTo"](...P(...p)));
      x.closePath();
      x.fillStyle = bg;
      x.fill();
      x.lineWidth = 2;
      x.stroke();
      x.lineWidth = 0.8;
      x.beginPath();
      for (let u = a + du + 12; u < b + du - 4; u += 6) {
        x.moveTo(...P(u, y + m * 0.45 - 9));
        x.lineTo(...P(u, y + m * 0.45));
      }
      x.stroke();
      if (!i) {
        const r = { c: () => y - m * 0.05, w: () => m, from: a, to: b };
        x.lineWidth = 1.2;
        for (let u = a + 24, k = 0; u < b - 16; u += 34, k++) {
          const [X, Y] = P(u, y - m * 0.28),
            [X2, Y2] = P(u + 14, y + m * 0.18);
          x.fillStyle = bg;
          x.beginPath();
          for (let n = 0; n < 6; n++) {
            const t = (n / 6) * TAU;
            x.moveTo(X + Math.cos(t) * 5 + 3, Y + Math.sin(t) * 5);
            x.arc(X + Math.cos(t) * 5, Y + Math.sin(t) * 5, 3, 0, TAU);
          }
          x.stroke();
          x.beginPath();
          x.moveTo(X2, Y2 - 7);
          x.lineTo(X2 + 7, Y2);
          x.lineTo(X2, Y2 + 7);
          x.lineTo(X2 - 7, Y2);
          x.closePath();
          x.stroke();
        }
      }
    }
  };
  const threads = () => {
    const [, , , , f, g] = L.f,
      cut = f + (g - f) * 0.45,
      M = L.mid,
      m = L.main;
    x.strokeStyle = ink;
    x.lineWidth = 1;
    x.beginPath();
    for (let u = f + 10 + (((off % 26) + 26) % 26); u < cut; u += 26)
      for (const s of [-1, 1]) {
        const y = M + (s * m) / 2 + fold(u) * 9;
        x.moveTo(...P(u, y));
        x.quadraticCurveTo(
          ...P(u - 6, y + s * 14),
          ...P(u + 7, y + s * (18 + 6 * Math.sin(u * 3))),
        );
      }
    x.stroke();
  };
  const zone = () => {
    const [a, b, d, e, f, g] = L.f,
      mid = (d + e) / 2;
    return [
      [[0], a, b],
      [[1], b, f],
      [[2], b, f],
      [[3], f, f + (L.f[5] - f)],
      [[9], L.f[5], g],
    ];
  };
  const draw = () => {
    const s = hot >= 0 ? hot : pin,
      Z = zone();
    const heavy = (ri, u) =>
      s >= 0 && s < 4 && Z[s][0][0] == ri && u >= Z[s][1] && u <= Z[s][2];
    const R0 = Math.min(2, devicePixelRatio || 1),
      sc = L.sc;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, c.width, c.height);
    x.setTransform(
      R0 * sc,
      0,
      0,
      R0 * sc,
      ((W - (small ? 390 : 1440) * sc) / 2) * R0,
      0,
    );
    x.lineCap = "round";
    x.lineJoin = "round";
    /* strings to the tags */
    x.strokeStyle = ink;
    x.lineWidth = 1;
    const R2 = ribbons(),
      anchor = [[R2[0], 0.5], [R2[1], 0.5], [R2[2], 0.5], [R2[3], 0.5], null];
    tags.forEach((t, i) => {
      const [u, v] = t.at,
        above = v < L.mid,
        h = t.offsetHeight / sc;
      let ev =
        i == 4
          ? L.mid + (above ? -1 : 1) * 40
          : i == 0
            ? L.mid + ((above ? -1 : 1) * L.main) / 2
            : anchor[i][0].c(u) + ((above ? -1 : 1) * anchor[i][0].w(u)) / 2;
      const from = P(u, ev),
        ox = (W - (small ? 390 : 1440) * sc) / 2,
        to = [
          parseFloat(t.style.left) / sc - ox / sc,
          parseFloat(t.style.top) / sc + (small ? h / 2 : above ? h : 6),
        ];
      x.beginPath();
      x.moveTo(...from);
      x.quadraticCurveTo(
        (from[0] + to[0]) / 2 + 8,
        (from[1] + to[1]) / 2,
        ...to,
      );
      x.stroke();
    });
    R2.forEach((r, i) => cloth(r, i, heavy));
    roll();
    threads();
    stack();
    /* where the lot is now */
    const u = L.f[0] + 20 + lot * (L.f[5] - L.f[0] - 30),
      r =
        u < L.f[1]
          ? R2[0]
          : u < L.f[4] + (L.f[5] - L.f[4]) * 0 + 1
            ? R2[1]
            : R2[3],
      [X, Y] = P(u, r.c(u) - r.w(u) / 2 - 16 + fold(u) * 9);
    dart(x, X, Y, small ? 0 : Math.PI / 2, 2.1, GOLD);
  };
  const show = () => {
    const s = hot >= 0 ? hot : pin;
    say.textContent = s < 0 ? rest : SAY[s];
    press(tags, tags[s]);
    dirty = 1;
  };
  tags.forEach((t, i) => {
    t.addEventListener("pointerenter", () => {
      hot = i;
      show();
    });
    t.addEventListener("pointerleave", () => {
      hot = -1;
      show();
    });
    t.addEventListener("focus", () => {
      hot = i;
      show();
    });
    t.addEventListener("blur", () => {
      hot = -1;
      show();
    });
    t.addEventListener("click", () => {
      pin = i;
      show();
      pluck([196, 220, 262, 294, 392][i], 0.07, 1);
    });
  });
  build();
  await document.fonts.ready;
  build();
  return {
    tick(dt) {
      if (c.clientWidth != W || c.clientHeight != H) build();
      if (!CALM) {
        off += dt * 16;
        lot = (lot + dt * 0.028) % 1;
      }
      if (!CALM || dirty) {
        draw();
        dirty = 0;
      }
    },
  };
};
