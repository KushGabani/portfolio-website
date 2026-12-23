import {
  CALM,
  TAU,
  clamp,
  $,
  $$,
  chime,
  dart,
  GOLD,
  at,
  pen,
  press,
} from "../engine";
import { draught } from "../scroll";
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
      ? { l: 800, mid: 172, main: 150, strip: 88, off: 104 }
      : { l: 1440, mid: 262, main: 170, strip: 100, off: 118 };
    L.sc = small ? Math.min(W / 390, H / 800) : Math.min(W / 1440, H / 540);
    const f = [
      small ? 0.106 : 0.062,
      small ? 0.23 : 0.21,
      0.32,
      0.6,
      0.71,
      0.855,
      0.965,
    ];
    L.f = f.map((v) => v * L.l);
    dirty = 1;
    /* tags hang beside their stretch of cloth */
    const at = small
      ? [
          [0.15, 348],
          [0.4, 172],
          [0.52, 172],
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
      const half = t.offsetWidth / 2 + 10;
      t.style.left = clamp(ox + X * L.sc, half, W - half) + "px";
      /* a tag above the cloth clears it however small the drawing gets */
      const over = (L.mid - L.off - L.strip / 2 - 14) * L.sc - t.offsetHeight;
      t.style.top =
        (!small && v < L.mid ? Math.min(Y * L.sc, over - 10) : Y * L.sc) + "px";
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
      g: (v) => (sg < 0 ? v / 2 : 0.5 + v / 2),
      own: (u) => ease((u - b) / (d - b)) * (1 - ease((u - e) / (f - e))),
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
      { from: a - 52, to: b, c: () => M, w: () => m },
      br(-1),
      br(1),
      { from: f, to: L.f[6] - 22, c: () => M, w: () => m },
    ];
  };
  const fold = (u) => Math.sin(u / 47 + 1.3 * Math.sin(u / 131));
  /* The cloth is one surface from the roll to the pile, so every piece takes its
     ripple from the same place: near a fork a branch still moves as the half of
     the whole that it is (r.g), and only further out as a strip of its own. The
     ripple dies away at both ends, where the cloth lies on the roll and the pile. */
  const pt = (r, u, v) => {
    const [a, , , , , e] = L.f,
      calm = ease((u - a) / 110) * (1 - ease((u - e + 90) / 90)),
      own = r.own ? r.own(u) : 0,
      whole = r.g ? r.g(v) : v,
      mix = (fn) => (1 - own) * fn(whole) + own * fn(v),
      turn = Math.cos(u / 47 + 1.3 * Math.sin(u / 131)),
      /* on the roll the weft goes round it */
      wrap = 24 * (1 - ease((u - a + 52) / 130));
    return P(
      u +
        calm * 9 * turn * mix((q) => Math.sin(q * Math.PI)) +
        wrap * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) * (r.g ? 0 : 1),
      r.c(u) +
        (v - 0.5) * r.w(u) +
        calm * (fold(u) * 9 + mix((q) => Math.sin(q * TAU + u / 60)) * 2.5),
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
  const cloth = (r, ri) => {
    const a = r.from,
      b = r.to;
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
    /* a branch carries exactly half the threads of the whole */
    const n = Math.round(L.main / 13) * (r.g ? 1 : 2);
    for (let j = 1; j < n; j++) {
      const v = j / n;
      for (let u = a; u < b; u += 7) {
        const e = Math.min(b, u + 7);
        add(pt(r, u, v), pt(r, e, v), 0.18 + 0.5 * sh(u));
      }
    }
    for (let u = a + ((((off - a) % 7) + 7) % 7); u < b; u += 7) {
      const s = sh(u);
      for (let j = 0; j < 8; j++)
        add(
          pt(r, u, j / 8),
          pt(r, u, (j + 1) / 8),
          0.2 + 1.5 * s * s + (0.25 * Math.abs(j - 3.5)) / 3.5,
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
        x.lineWidth = w;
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
  /* the end of the roll; its side is the cloth itself */
  const roll = () => {
    const u = L.f[0] - 52,
      r = L.main / 2,
      M = L.mid;
    x.fillStyle = bg;
    x.strokeStyle = ink;
    const ell = (rx, ry) => {
      const [X, Y] = P(u, M);
      x.beginPath();
      x.ellipse(X, Y, small ? ry : rx, small ? rx : ry, 0, 0, TAU);
    };
    ell(24, r);
    x.fill();
    x.lineWidth = 2.6;
    x.stroke();
    x.lineWidth = 1;
    for (const k of [0.84, 0.68, 0.52, 0.36]) {
      ell(24 * k, r * k);
      x.stroke();
    }
    ell(4, 11);
    x.fillStyle = ink;
    x.fill();
  };
  /* the folds already lying under the length that is arriving */
  const pile = () => {
    const a = L.f[5],
      b = L.f[6] - 22,
      h = L.main / 2,
      M = L.mid;
    x.strokeStyle = ink;
    x.fillStyle = bg;
    for (let i = 5; i > 0; i--) {
      const dv = i * 8,
        du = i * 4.5;
      x.beginPath();
      [
        [a + du, M - h + dv],
        [b + du, M - h + dv],
        [b + du, M + h + dv],
        [a + du, M + h + dv],
      ].forEach((p, k) => x[k ? "lineTo" : "moveTo"](...P(...p)));
      x.closePath();
      x.fill();
      x.lineWidth = 1.8;
      x.stroke();
      x.lineWidth = 0.8;
      x.beginPath();
      for (let u = a + du + 5; u < b + du; u += 6) {
        x.moveTo(...P(u, M + h + dv - 6));
        x.lineTo(...P(u, M + h + dv));
      }
      x.stroke();
    }
  };
  /* where the top length turns under */
  const turned = () => {
    const b = L.f[6] - 22,
      h = L.main / 2;
    x.strokeStyle = ink;
    for (const [d, w] of [
      [0, 2.6],
      [5, 0.8],
    ]) {
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(...P(b - d, L.mid - h));
      x.lineTo(...P(b - d, L.mid + h));
      x.stroke();
    }
  };
  const threads = (r) => {
    const [, , , , f, g] = L.f,
      cut = f + (g - f) * 0.6;
    x.strokeStyle = ink;
    x.lineWidth = 1;
    x.beginPath();
    for (let u = f + 10 + (((off % 26) + 26) % 26); u < cut; u += 26)
      for (const s of [-1, 1]) {
        const [X, Y] = pt(r, u, s < 0 ? 0 : 1),
          [a, b] = small ? [Y, X] : [X, Y];
        x.moveTo(X, Y);
        x.quadraticCurveTo(
          ...P(a - 6, b + s * 14),
          ...P(a + 7, b + s * (18 + 6 * Math.sin(u * 3))),
        );
      }
    x.stroke();
  };
  /* The stage you point at stays as it is and the others fade back. Each stage
     owns a piece of the drawing: a ribbon, from u to u, and how far past its two
     edges the loose threads, the roll or the pile reach. */
  const lit = [1, 1, 1, 1, 1];
  const FAINT = 0.28;
  const fade = (R2) => {
    const [a, b, , , f, g, h] = L.f;
    const own = [
      [0, a - 130, b, 30, 30],
      [1, b, f, 30, 0],
      [2, b, f, 0, 30],
      [3, f, g, 30, 30],
      [3, g, h + 50, 30, 60],
    ];
    x.save();
    x.globalCompositeOperation = "destination-out";
    own.forEach(([ri, from, to, over, under], i) => {
      if (lit[i] > 0.995) return;
      const edge = (u, v, by) => {
        const p = pt(R2[ri], u, v);
        if (!by) {
          // between the two branches: take in the edge line, not the neighbour
          const gap = Math.abs(
            pt(R2[1], u, 1)[small ? 0 : 1] - pt(R2[2], u, 0)[small ? 0 : 1],
          );
          by = Math.min(3, gap / 2);
        }
        p[small ? 0 : 1] += v ? by : -by;
        return p;
      };
      x.beginPath();
      for (let u = from; u < to; u += 8) x.lineTo(...edge(u, 0, over));
      for (let v = 0; v <= 1; v += 0.125) {
        const p = pt(R2[ri], to, v);
        if (v == 0) x.lineTo(...edge(to, 0, over));
        x.lineTo(...p);
      }
      for (let u = to; u > from; u -= 8) x.lineTo(...edge(u, 1, under));
      for (let v = 1; v >= 0; v -= 0.125) {
        if (v == 1) x.lineTo(...edge(from, 1, under));
        x.lineTo(...pt(R2[ri], from, v));
      }
      x.closePath();
      x.globalAlpha = 1 - lit[i];
      x.fill();
    });
    x.restore();
  };
  const draw = () => {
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
    const R2 = ribbons();
    tags.forEach((t, i) => {
      const [u, v] = t.at,
        above = v < L.mid,
        h = t.offsetHeight / sc;
      const r = R2[[0, 1, 2, 3, 3][i]];
      const from =
          i == 4
            ? P(u, L.mid + (above ? -1 : 1) * (L.main / 2 + (above ? 0 : 40)))
            : pt(r, u, above ? 0 : 1),
        ox = (W - (small ? 390 : 1440) * sc) / 2,
        to = [
          (parseFloat(t.style.left) - ox) / sc +
            // on a phone the string meets the side of the tag
            (small ? (r == R2[1] ? -1 : r == R2[2] ? 1 : -1) : 0) *
              (t.offsetWidth / sc / 2),
          parseFloat(t.style.top) / sc + (small ? h / 2 : above ? h : 6),
        ];
      x.globalAlpha = lit[i];
      x.beginPath();
      x.moveTo(...from);
      x.quadraticCurveTo(
        (from[0] + to[0]) / 2 + 8,
        (from[1] + to[1]) / 2,
        ...to,
      );
      x.stroke();
    });
    x.globalAlpha = 1;
    pile();
    R2.forEach(cloth);
    roll();
    turned();
    threads(R2[3]);
    fade(R2);
    /* where the lot is now */
    const u = L.f[0] + 20 + lot * (L.f[5] - L.f[0] - 30),
      r =
        u < L.f[1]
          ? R2[0]
          : u < L.f[4] + (L.f[5] - L.f[4]) * 0 + 1
            ? R2[1]
            : R2[3],
      stage = r == R2[0] ? 0 : r == R2[1] ? 1 : u < L.f[5] ? 3 : 4,
      [X, Y] = pt(r, u, 0),
      [gx, gy] = small ? [X - 16, Y] : [X, Y - 16];
    x.globalAlpha = lit[stage];
    dart(x, gx, gy, small ? 0 : Math.PI / 2, 2.1, GOLD);
    x.globalAlpha = 1;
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
    t.addEventListener("click", (e) => {
      // a second press lets go again
      if (pin == i) pin = hot = -1;
      else pin = i;
      show();
      chime(e);
    });
  });
  build();
  await document.fonts.ready;
  build();
  return {
    tick(dt) {
      if (c.clientWidth != W || c.clientHeight != H) build();
      if (!CALM) {
        // scrolling draws the cloth through a little faster
        off += dt * (16 + clamp(draught.v * 0.12, -90, 90));
        lot = (lot + dt * 0.028) % 1;
      }
      const s = hot >= 0 ? hot : pin;
      tags.forEach((t, i) => {
        const to = s < 0 || s == i ? 1 : FAINT;
        if (lit[i] == to) return;
        lit[i] += (to - lit[i]) * (CALM ? 1 : Math.min(1, dt * 9));
        if (Math.abs(to - lit[i]) < 0.004) lit[i] = to;
        t.style.opacity = lit[i];
        dirty = 1;
      });
      if (!CALM || dirty) {
        draw();
        dirty = 0;
      }
    },
  };
};
