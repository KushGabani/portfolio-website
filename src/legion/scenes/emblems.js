import { TAU, R, clamp, $, $$, pluck, strokes, Plate, gr } from "../engine";
/* ---------- seven emblems ---------- */
export const emblems = async (el) => {
  const c = $("canvas", el),
    P = new Plate(c),
    W = P.W,
    H = P.H,
    q = Math.min(W, H),
    rows = $$("[data-emblem]", el);
  P.push = 60;
  const poly = (x, p, v) => {
    x.fillStyle = gr(v);
    x.beginPath();
    p.forEach((a, i) => x[i ? "lineTo" : "moveTo"](a[0], a[1]));
    x.fill();
  };
  const A = {
    crystal: (x) => {
      poly(
        x,
        [
          [50, 4],
          [26, 30],
          [38, 34],
        ],
        0.75,
      );
      poly(
        x,
        [
          [50, 4],
          [38, 34],
          [60, 34],
        ],
        1,
      );
      poly(
        x,
        [
          [50, 4],
          [60, 34],
          [76, 30],
        ],
        0.35,
      );
      poly(
        x,
        [
          [26, 30],
          [38, 34],
          [36, 72],
          [22, 64],
        ],
        0.5,
      );
      poly(
        x,
        [
          [38, 34],
          [60, 34],
          [62, 74],
          [36, 72],
        ],
        0.86,
      );
      poly(
        x,
        [
          [60, 34],
          [76, 30],
          [80, 62],
          [62, 74],
        ],
        0.22,
      );
      poly(
        x,
        [
          [22, 64],
          [36, 72],
          [48, 96],
        ],
        0.32,
      );
      poly(
        x,
        [
          [36, 72],
          [62, 74],
          [48, 96],
        ],
        0.62,
      );
      poly(
        x,
        [
          [62, 74],
          [80, 62],
          [48, 96],
        ],
        0.14,
      );
    },
    eye: (x) => {
      const g = x.createLinearGradient(0, 20, 0, 80);
      g.addColorStop(0, gr(0.5));
      g.addColorStop(1, gr(1));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(3, 52);
      x.quadraticCurveTo(48, 4, 97, 50);
      x.quadraticCurveTo(52, 92, 3, 52);
      x.fill();
      x.fillStyle = gr(0);
      x.beginPath();
      x.arc(50, 48, 22, 0, TAU);
      x.fill();
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        x.strokeStyle = gr(0.45 + 0.5 * Math.max(0, Math.cos(a - 2.4)));
        x.lineWidth = 2.6;
        x.beginPath();
        x.moveTo(50 + Math.cos(a) * 10, 48 + Math.sin(a) * 10);
        x.lineTo(50 + Math.cos(a) * 20, 48 + Math.sin(a) * 20);
        x.stroke();
      }
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(44, 41, 4.4, 0, TAU);
      x.fill();
      x.strokeStyle = gr(0.25);
      x.lineWidth = 3.4;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(6, 36);
      x.quadraticCurveTo(48, -8, 95, 32);
      x.stroke();
    },
    leaf: (x) => {
      x.save();
      x.translate(50, 50);
      x.rotate(0.5);
      for (const s of [-1, 1]) {
        const g = x.createLinearGradient(0, 0, s * 30, 0);
        g.addColorStop(0, gr(s < 0 ? 1 : 0.5));
        g.addColorStop(1, gr(s < 0 ? 0.55 : 0.18));
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, -48);
        x.bezierCurveTo(s * 34, -24, s * 36, 14, 0, 40);
        x.fill();
      }
      x.globalCompositeOperation = "source-atop";
      x.strokeStyle = gr(0);
      x.lineWidth = 1.6;
      for (let i = -4; i < 5; i++)
        for (const s of [-1, 1]) {
          x.beginPath();
          x.moveTo(0, i * 8 + 6);
          x.quadraticCurveTo(s * 13, i * 8, s * 28, i * 8 - 12);
          x.stroke();
        }
      x.globalCompositeOperation = "source-over";
      x.strokeStyle = gr(0.8);
      x.lineWidth = 2.6;
      x.beginPath();
      x.moveTo(0, -46);
      x.lineTo(0, 50);
      x.stroke();
      x.restore();
    },
    ring: (x) => {
      for (let i = 0; i < 30; i++) {
        const r = 15 + i * 1.05,
          k = i / 29;
        x.strokeStyle = gr(0.2 + 0.8 * Math.sin(k * Math.PI));
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(50, 50, r, 0, TAU);
        x.stroke();
      }
      x.fillStyle = gr(0);
      [
        [31, 27],
        [52, 18],
        [72, 33],
        [80, 54],
        [66, 74],
        [44, 80],
        [24, 66],
        [21, 45],
      ].forEach(([a, b], i) => {
        x.save();
        x.translate(a, b);
        x.rotate(i * 1.3);
        x.beginPath();
        x.roundRect(-4.6, -1.5, 9.2, 3, 1.5);
        x.fill();
        x.restore();
      });
    },
    snake: (x) => {
      const N = 230,
        p = (i) => {
          const t = (i / N) * TAU * 0.94 - 1.32,
            r = 37;
          return [50 + Math.cos(t) * r, 50 + Math.sin(t) * r, t];
        };
      for (let i = 0; i < N; i++) {
        const [a, b, t] = p(i),
          w = 2.2 + 7 * Math.pow(i / N, 0.55);
        for (let k = -6; k <= 6; k++) {
          const u = k / 6;
          x.fillStyle = gr(
            (0.18 + 0.8 * Math.pow(1 - Math.abs(u - 0.2) / 1.2, 1.4)) *
              (i % 7 < 1 && Math.abs(u) < 0.9 ? 0.25 : 1),
          );
          x.beginPath();
          x.arc(a + Math.cos(t) * u * w, b + Math.sin(t) * u * w, 1.1, 0, TAU);
          x.fill();
        }
      }
      const [a, b, t] = p(N);
      x.save();
      x.translate(a, b);
      x.rotate(t + Math.PI / 2);
      const g = x.createLinearGradient(0, -10, 0, 10);
      g.addColorStop(0, gr(0.4));
      g.addColorStop(0.5, "#fff");
      g.addColorStop(1, gr(0.3));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(-6, -9);
      x.quadraticCurveTo(10, -14, 20, 0);
      x.quadraticCurveTo(10, 14, -6, 9);
      x.fill();
      x.fillStyle = gr(0);
      x.beginPath();
      x.arc(7, -4.6, 1.9, 0, TAU);
      x.fill();
      x.restore();
    },
    column: (x) => {
      const col = (X, Y0, Y1, cap) => {
        for (let i = 0; i < 11; i++) {
          const u = (i / 10) * 2 - 1;
          x.fillStyle = gr(
            0.14 +
              0.86 * Math.pow(clamp(1 - Math.abs(u + 0.3) / 1.35, 0, 1), 1.2),
          );
          x.fillRect(X - 13 + i * 2.4, Y0, 1.9, Y1 - Y0);
        }
        x.fillStyle = gr(0.5);
        x.fillRect(X - 18, cap > 0 ? Y0 - 3 : Y1 - 2, 36, 5);
        x.fillStyle = gr(0.2);
        x.fillRect(X - 15, cap > 0 ? Y0 + 2.6 : Y1 - 6.4, 30, 3.8);
      };
      col(64, 0, 30, -1);
      col(64, 66, 100, 1);
      x.save();
      x.translate(28, 47);
      const g = x.createRadialGradient(-4, -5, 1, 0, 0, 15);
      g.addColorStop(0, "#fff");
      g.addColorStop(1, gr(0.3));
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(0, 0, 15, 11.5, -0.15, 0, TAU);
      x.fill();
      poly(
        x,
        [
          [12, -4],
          [25, 1],
          [12, 6],
        ],
        0.2,
      );
      x.fillStyle = gr(0);
      x.beginPath();
      x.arc(7, -4, 2, 0, TAU);
      x.fill();
      x.beginPath();
      x.ellipse(-6, 2, 9, 5.5, 0.35, 0, TAU);
      x.fillStyle = gr(0.1);
      x.fill();
      x.beginPath();
      x.ellipse(-7, 1, 8, 4.5, 0.35, 0, TAU);
      x.fillStyle = gr(0.95);
      x.fill();
      x.restore();
    },
    digit: (x) => {
      const g = x.createLinearGradient(20, 0, 80, 100);
      g.addColorStop(0, gr(0.75));
      g.addColorStop(1, gr(0.15));
      x.strokeStyle = g;
      x.lineWidth = 11;
      x.lineCap = x.lineJoin = "round";
      x.beginPath();
      x.moveTo(24, 22);
      x.quadraticCurveTo(50, 14, 78, 17);
      x.quadraticCurveTo(54, 48, 44, 90);
      x.moveTo(34, 53);
      x.lineTo(68, 50);
      x.stroke();
    },
  };
  const made = {},
    go = (r, o) => {
      const k = r.dataset.emblem,
        sz = q * 0.96;
      made[k] =
        made[k] ||
        strokes(
          (x) => {
            x.scale(sz / 100, sz / 100);
            A[k](x);
          },
          sz,
          sz,
          (W - sz) / 2,
          (H - sz) / 2,
          {
            sep: 3.1,
            seg: 4.6,
            maxw: 3.1,
            minw: 0.4,
            min: 0,
            al: 1,
            inv: 1,
            bend: 13,
            blur: 5,
            lo: 0,
            hi: 0.92,
            gam: 1.1,
          },
        );
      rows.forEach((z) => z.toggleAttribute("data-on", z == r));
      P.order(made[k], Object.assign({ delay: () => R() * 0.16 }, o));
    };
  let on = rows[0];
  rows.forEach((r, i) => {
    const f = () => {
      if (on == r) return;
      on = r;
      go(r);
      pluck([196, 220, 262, 294, 349, 392, 440][i], 0.045, 0.8);
    };
    r.addEventListener("pointerenter", f);
    r.addEventListener("focus", f);
  });
  go(on, { from: () => [W * R(), H + 30, 0, 0], delay: () => R() * 0.7 });
  /* no pointer on a phone, so the emblems take turns */
  let hold = W > 420 ? 1e9 : 3.4,
    ri = 0;
  return {
    tick(dt) {
      if ((hold -= dt) < 0) {
        hold = 3.4;
        ri = (ri + 1) % rows.length;
        on = rows[ri];
        go(on);
      }
      P.tick(dt);
    },
  };
};
