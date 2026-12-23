import { TAU, R, clamp, contour, strokes, at, gr } from "../engine";
/* the drawings the factory is built from; C() gives the current scale and colours */
export const art = (C) => {
  /* a picture drawn once, kept at screen sharpness */
  const sheet = (w, h, draw) => {
    const s = document.createElement("canvas"),
      { R, sc, ink } = C(),
      k = R * sc;
    s.width = Math.ceil(w * k);
    s.height = Math.ceil(h * k);
    const g = s.getContext("2d");
    g.scale(k, k);
    g.strokeStyle = g.fillStyle = ink;
    g.lineJoin = "round";
    draw(g);
    return s;
  };
  const path = (g, p, open) => {
    g.beginPath();
    p.forEach((a, i) => g[i ? "lineTo" : "moveTo"](a[0], a[1]));
    open || g.closePath();
  };
  const line = (g, a, b, w) => {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
  };
  const solid = (g, w = 1.5) => {
    g.fillStyle = C().bg;
    g.fill();
    g.lineWidth = w;
    g.stroke();
    g.fillStyle = C().ink;
  };
  /* parallel burin lines inside a shape */
  const hatch = (g, p, ang, sep, w) => {
    g.save();
    path(g, p);
    g.clip();
    const xs = p.map((a) => a[0]),
      ys = p.map((a) => a[1]),
      mx = (Math.min(...xs) + Math.max(...xs)) / 2,
      my = (Math.min(...ys) + Math.max(...ys)) / 2,
      r = Math.hypot(Math.max(...xs) - mx, Math.max(...ys) - my) + 2,
      C = Math.cos(ang),
      S = Math.sin(ang);
    for (let v = -r; v < r; v += sep)
      line(
        g,
        [mx - C * r - S * v, my - S * r + C * v],
        [mx + C * r - S * v, my + S * r + C * v],
        w,
      );
    g.restore();
  };
  /* a squared timber between two points */
  const beam = (g, a, b, t) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy),
      u = ((-dy / l) * t) / 2,
      v = ((dx / l) * t) / 2,
      p = [
        [a[0] + u, a[1] + v],
        [b[0] + u, b[1] + v],
        [b[0] - u, b[1] - v],
        [a[0] - u, a[1] - v],
      ];
    path(g, p);
    solid(g, 1.2);
    for (const [k, wd] of [
      [0.18, 1.5],
      [0.02, 0.9],
      [-0.3, 0.6],
    ])
      line(
        g,
        [a[0] + u * 2 * k, a[1] + v * 2 * k],
        [b[0] + u * 2 * k, b[1] + v * 2 * k],
        wd,
      );
  };

  /* ---- a toothed wheel, in its own space ---- */
  const gear = (q, m) => {
    const { bg, ink, W } = C();
    const { z, n } = q,
      r = (m * z) / 2,
      ro = r + m,
      rr = r - 1.15 * m,
      p = TAU / z,
      ri = rr - r * 0.11 - 3,
      hub = r * 0.21,
      half = ro + 3,
      at2 = (a, d) => [half + Math.cos(a) * d, half + Math.sin(a) * d];
    const outline = (g) => {
      for (let i = 0; i < z; i++) {
        const a = i * p;
        for (const [k, d] of [
          [-0.31, rr],
          [-0.15, ro],
          [0.15, ro],
          [0.31, rr],
        ]) {
          const P = at2(a + k * p, d);
          g[i || k > -0.3 ? "lineTo" : "moveTo"](P[0], P[1]);
        }
      }
      g.closePath();
    };
    const wo = r * 0.04 + 1.5,
      wi = r * 0.075 + 2,
      holes = (g) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            b = ((i + 1) / n) * TAU,
            o = Math.asin(wo / ri),
            h = Math.asin(wi / hub / 1.12);
          g.moveTo(...at2(a + o, ri));
          g.arc(half, half, ri, a + o, b - o);
          g.lineTo(...at2(b - h, hub * 1.12));
          g.arc(half, half, hub * 1.12, b - h, a + h, true);
          g.closePath();
        }
      };
    const body = (g) => {
      g.beginPath();
      outline(g);
      holes(g);
    };
    const tone = (g, w) => {
      g.translate(half - w / 2, half - w / 2);
      g.translate(w / 2 - half, w / 2 - half);
      body(g);
      g.save();
      g.clip("evenodd");
      const rg = g.createRadialGradient(half, half, hub, half, half, ro);
      for (const [d, v] of [
        [hub, 0.3],
        [ri - 2, 0.3],
        [ri + 1, 0.95],
        [(ri + rr) / 2 - 1, 0.4],
        [(ri + rr) / 2 + 1, 0.08],
        [rr - 1, 0.92],
        [rr + 1, 0.3],
        [ro, 0.75],
      ])
        rg.addColorStop(clamp((d - hub) / (ro - hub), 0, 1), gr(v));
      g.fillStyle = rg;
      g.fillRect(0, 0, half * 2, half * 2);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          C = Math.cos(a),
          S = Math.sin(a),
          lg = g.createLinearGradient(
            half + S * wi,
            half - C * wi,
            half - S * wi,
            half + C * wi,
          );
        lg.addColorStop(0, gr(0.25));
        lg.addColorStop(0.5, gr(1));
        lg.addColorStop(1, gr(0.3));
        g.fillStyle = lg;
        path(g, [
          [half + C * hub * 0.9 + S * wi, half + S * hub * 0.9 - C * wi],
          [half + C * ri + S * wo, half + S * ri - C * wo],
          [half + C * ri - S * wo, half + S * ri + C * wo],
          [half + C * hub * 0.9 - S * wi, half + S * hub * 0.9 + C * wi],
        ]);
        g.fill();
      }
      const hg = g.createRadialGradient(half, half, 0, half, half, hub * 1.12);
      for (const [d, v] of [
        [0, 0.2],
        [0.42, 0.25],
        [0.5, 1],
        [0.8, 0.35],
        [0.86, 0.9],
        [1, 0.45],
      ])
        hg.addColorStop(d, gr(v));
      g.fillStyle = hg;
      g.beginPath();
      g.arc(half, half, hub * 1.12, 0, TAU);
      g.fill();
      g.restore();
    };
    const k = W > 760 ? 1 : 0.62,
      S = strokes(
        tone,
        half * 2,
        half * 2,
        0,
        0,
        {
          sep: 3.3 * k,
          seg: 4.2 * k,
          maxw: 2.5 * k,
          minw: 0.3,
          min: 0.08,
          blur: 1,
          field: 5,
          lo: 0.04,
          gam: 1.1,
        },
        contour,
      );
    q.r = r;
    q.half = half;
    q.img = sheet(half * 2, half * 2, (g) => {
      body(g);
      g.fillStyle = bg;
      g.fill("evenodd");
      g.fillStyle = ink;
      const B = [[], [], [], [], [], []];
      for (let i = 0; i < S.length; i += 4)
        B[Math.min(5, (S[i + 3] * 2.4) | 0)].push(i);
      B.forEach((l, j) => {
        if (!l.length) return;
        g.lineWidth = (j + 0.6) / 2.4;
        g.beginPath();
        for (const i of l) {
          const C = Math.cos(S[i + 2]) * 2.3 * k,
            T = Math.sin(S[i + 2]) * 2.3 * k;
          g.moveTo(S[i] - C, S[i + 1] - T);
          g.lineTo(S[i] + C, S[i + 1] + T);
        }
        g.stroke();
      });
      g.lineWidth = 1.6 * k;
      g.beginPath();
      outline(g);
      g.stroke();
      g.lineWidth = 1.3 * k;
      g.beginPath();
      holes(g);
      g.stroke();
      for (const d of [rr - 1, (ri + rr) / 2, hub * 0.56]) {
        g.lineWidth = (d < r / 2 ? 1.6 : 1) * k;
        g.beginPath();
        g.arc(half, half, d, 0, TAU);
        g.stroke();
      }
      for (let i = 0; i < n; i++)
        for (const d of [(ri + rr) / 2, hub * 0.8]) {
          g.beginPath();
          g.arc(
            ...at2((i / n) * TAU, d),
            d < r / 2 ? 2.2 * k : 3.6 * k,
            0,
            TAU,
          );
          solid(g, 1.1);
        }
      g.beginPath();
      g.rect(half - hub * 0.22, half - hub * 0.22, hub * 0.44, hub * 0.44);
      solid(g, 1.8 * k);
    });
  };

  /* ---- the stones, each drawn standing on (w/2, h) ---- */
  const ell = (g, X, Y, rx, ry, a = 0, b = TAU) => {
    g.beginPath();
    g.ellipse(X, Y, rx, ry, 0, a, b);
  };
  const cyl = (g, cx, top, bot, r, ry, flutes) => {
    const { bg, ink } = C();
    const body = () => {
      g.beginPath();
      g.moveTo(cx - r, top);
      g.lineTo(cx - r, bot);
      g.ellipse(cx, bot, r, ry, 0, Math.PI, 0, true);
      g.lineTo(cx + r, top);
      g.ellipse(cx, top, r, ry, 0, 0, Math.PI, true);
    };
    body();
    g.fillStyle = bg;
    g.fill();
    g.fillStyle = ink;
    const light = (a) => Math.pow(Math.max(0, Math.cos(a + 0.65)), 1.6),
      vline = (a, w) => {
        const X = cx + Math.sin(a) * r,
          d = Math.cos(a) * ry;
        line(g, [X, top + d], [X, bot + d], w);
      };
    if (flutes) {
      const K = 8,
        s = Math.PI / K;
      for (let i = 0; i < K; i++) {
        const a = -Math.PI / 2 + i * s,
          l = light(a + s / 2);
        vline(a + s * 0.08, 1.5);
        vline(a + s * 0.55, 0.25 + l * 1.5);
        vline(a + s * 0.72, 0.3 + l * 2.1);
        vline(a + s * 0.87, 0.3 + l * 1.5);
      }
      vline(Math.PI / 2, 1.5);
    } else
      for (let a = -1.5; a < 1.55; a += 0.13) vline(a, 0.25 + light(a) * 2.7);
    body();
    g.lineWidth = 1.6;
    g.stroke();
    ell(g, cx, top, r, ry);
    solid(g);
    for (const k of [0.78, 0.55, 0.3]) {
      ell(g, cx, top, r * k, ry * k);
      g.lineWidth = 0.9;
      g.stroke();
    }
    if (flutes)
      for (let i = 0; i <= 8; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 8;
        line(
          g,
          [cx + Math.sin(a) * r * 0.78, top + Math.cos(a) * ry * 0.78],
          [cx + Math.sin(a) * r, top + Math.cos(a) * ry],
          1.3,
        );
      }
  };
  const stones = () => {
    const { bg, q } = C(),
      w = 84,
      h = 80,
      S = (sw, sh, d) => {
        const pw = sw + 8,
          ph = sh + 22;
        return {
          w: pw * q,
          h: ph * q,
          H: sh * q,
          img: sheet(pw * q, ph * q, (g) => {
            g.scale(q, q);
            g.translate(pw / 2, ph - 10);
            d(g);
          }),
        };
      };
    /* origin: centre of the footing */
    const rough = S(100, h, (g) => {
      const P = [
        [-48, -4],
        [-50, -34],
        [-40, -44],
        [-44, -66],
        [-18, -80],
        [2, -72],
        [22, -84],
        [44, -62],
        [40, -46],
        [50, -28],
        [43, 0],
        [12, -5],
        [-14, 2],
      ];
      path(g, P);
      solid(g, 1.8);
      const f = [
        [
          [
            [-44, -66],
            [-18, -80],
            [2, -72],
            [22, -84],
            [44, -62],
            [8, -52],
            [-20, -58],
          ],
          0.25,
          3.4,
          1.9,
        ],
        [
          [
            [44, -62],
            [40, -46],
            [50, -28],
            [43, 0],
            [12, -5],
            [8, -52],
          ],
          1.15,
          4.6,
          0.9,
        ],
        [
          [
            [-44, -66],
            [-20, -58],
            [8, -52],
            [-12, -30],
            [-40, -44],
          ],
          -0.55,
          4,
          1.3,
        ],
        [
          [
            [-48, -4],
            [-50, -34],
            [-40, -44],
            [-12, -30],
            [12, -5],
            [-14, 2],
          ],
          -1.1,
          5.5,
          0.8,
        ],
      ];
      for (const [p, a, s, wd] of f) {
        hatch(g, p, a, s, wd);
        path(g, p);
        g.lineWidth = 1.3;
        g.stroke();
      }
      for (const p of [
        [
          [-12, -30],
          [8, -52],
          [12, -5],
        ],
        [
          [-30, -20],
          [-20, -14],
          [-24, -6],
        ],
        [
          [20, -30],
          [32, -22],
        ],
      ]) {
        path(g, p, 1);
        g.lineWidth = 1.1;
        g.stroke();
      }
    });
    const square = S(96, h, (g) => {
      const F = [
          [-42, 0],
          [-42, -66],
          [28, -66],
          [28, 0],
        ],
        T = [
          [-42, -66],
          [-28, -80],
          [42, -80],
          [28, -66],
        ],
        E = [
          [28, -66],
          [42, -80],
          [42, -14],
          [28, 0],
        ];
      for (const p of [F, T, E]) {
        path(g, p);
        solid(g, 1.8);
      }
      hatch(g, T, 0, 3, 2);
      hatch(g, E, -0.8, 4.4, 0.8);
      hatch(
        g,
        [
          [-37, -5],
          [-37, -61],
          [23, -61],
          [23, -5],
        ],
        0,
        5,
        1.1,
      );
      for (const p of [
        F,
        T,
        E,
        [
          [-37, -5],
          [-37, -61],
          [23, -61],
          [23, -5],
        ],
      ]) {
        path(g, p);
        g.lineWidth = 1.6;
        g.stroke();
      }
    });
    const drum = S(w, h, (g) => cyl(g, 0, -h + 2, -2, w / 2, 8));
    const flute = S(w, h, (g) => cyl(g, 0, -h + 2, -2, w / 2, 8, 1));
    /* Ionic: slab, two scrolls, eggs, a fluted neck */
    const cap = S(146, 78, (g) => {
      cyl(g, 0, -34, -2, 40, 7, 1);
      const band = [
        [-56, -62],
        [56, -62],
        [50, -33],
        [-50, -33],
      ];
      path(g, band);
      solid(g, 1.6);
      for (let i = -2; i <= 2; i++) {
        ell(g, i * 13, -43, 4.6, 7);
        g.lineWidth = 1.8;
        g.stroke();
        line(g, [i * 13 + 6.5, -50], [i * 13 + 6.5, -35], 0.9);
      }
      line(g, [-42, -56], [42, -56], 2.2);
      line(g, [-42, -52], [42, -52], 1);
      for (const s of [-1, 1]) {
        const X = s * 52,
          Y = -43;
        ell(g, X, Y, 20, 20);
        solid(g, 1.8);
        g.lineWidth = 2.6;
        g.beginPath();
        for (let t = 0; t <= 1; t += 0.012) {
          const a = -Math.PI / 2 - s * t * TAU * 2.4,
            d = 17 * (1 - t * 0.86);
          g[t ? "lineTo" : "moveTo"](X + Math.cos(a) * d, Y + Math.sin(a) * d);
        }
        g.stroke();
        ell(g, X, Y, 2.6, 2.6);
        g.fill();
      }
      const ab = [
        [-70, -62],
        [-73, -74],
        [73, -74],
        [70, -62],
      ];
      path(g, ab);
      solid(g, 1.8);
      line(g, [-72, -70], [72, -70], 2.4);
      line(g, [-70, -65], [70, -65], 0.9);
    });
    const slab = (g, hw, y0, y1) => {
      const p = [
        [-hw, y0],
        [hw, y0],
        [hw, y1],
        [-hw, y1],
      ];
      path(g, p);
      solid(g, 1.7);
      hatch(
        g,
        [
          [-hw, y0],
          [hw, y0],
          [hw, y0 + 6],
          [-hw, y0 + 6],
        ],
        0,
        2.6,
        1.6,
      );
      hatch(
        g,
        [
          [hw * 0.45, y0 + 6],
          [hw, y0 + 6],
          [hw, y1],
          [hw * 0.45, y1],
        ],
        -0.8,
        4,
        0.9,
      );
      line(g, [-hw, y0 + 6], [hw, y0 + 6], 1);
    };
    const foot = S(136, 52, (g) => {
      slab(g, 66, -27, -1);
      for (const [y0, y1, hw] of [
        [-40, -27, 56],
        [-52, -43, 50],
      ]) {
        g.beginPath();
        g.roundRect(-hw, y0, hw * 2, y1 - y0, (y1 - y0) / 2);
        solid(g, 1.7);
        for (let k = 2; k < y1 - y0 - 2; k += 2.8)
          line(
            g,
            [-hw + 8, y0 + k],
            [hw - 8, y0 + k],
            Math.max(0.4, 2.4 - k * 0.2),
          );
      }
      line(g, [-46, -41.5], [46, -41.5], 1.4);
    });
    return { rough, square, drum, flute, cap, foot };
  };

  return { sheet, path, line, solid, hatch, beam, gear, stones };
};
