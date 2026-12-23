import {
  TAU,
  R,
  $,
  $$,
  pluck,
  load,
  strokes,
  ARR,
  Plate,
  dart,
  ROMAN,
  GOLD,
  at,
  box,
  gr,
  press,
} from "../engine";
export const hero = async (el) => {
  const c = $("canvas", el),
    P = new Plate(c),
    f = $("[data-field]", el),
    form = $("form", el),
    inp = $("input", el),
    chips = $$("[data-order]", el),
    ro = $("[data-readout]", el);
  P.push = P.W < 700 ? 60 : 95;
  const small = P.W < 700,
    B = () => box(f, c),
    im = await load(c.dataset.src);
  let b = B();
  const hand = () => {
    const h = b.h,
      w = (h * im.width) / im.height;
    return strokes(
      im,
      w,
      h,
      b.x + (b.w - w) * (small ? 0.5 : 0.62),
      b.y + b.h - h,
      small
        ? { sep: 2.35, seg: 3.5, maxw: 2.2, bend: 15, blur: 7 }
        : { sep: 3.1, seg: 4.5, maxw: 3, bend: 22 },
    );
  };
  const H = hand(),
    N = H.length / 4;
  let mode = "Hand";
  /* muster: every agent starts on a grid across the whole page */
  const k0 = Math.sqrt((P.W * P.H) / N),
    cols0 = Math.ceil(P.W / k0);
  P.grow(N, (i) => [
    ((i % cols0) + 0.5) * k0,
    (((i / cols0) | 0) + 0.5) * k0,
    -0.5,
    ARR + 0.34,
  ]);
  const cx = b.x + b.w * 0.6,
    cy = b.y + b.h * 0.5;
  P.order(H, {
    delay: (x, y) => 0.15 + Math.hypot(x - cx, y - cy) / 3200 + R() * 0.15,
  });
  const word = (t) => {
    t = t.slice(0, 18);
    const w = b.w,
      h = Math.min(b.h, w * 0.8);
    const lines =
      t.length > 6 && t.includes(" ")
        ? t.split(" ").reduce((a, q) => {
            const l = a[a.length - 1];
            l && (l + " " + q).length < 7
              ? (a[a.length - 1] += " " + q)
              : a.push(q);
            return a;
          }, [])
        : [t];
    const fn = (x, W, Hh) => {
      x.font = `100px ${ROMAN}`;
      const mw = Math.max(...lines.map((l) => x.measureText(l).width)),
        fs = Math.min(((W * 0.97) / mw) * 100, Hh / lines.length / 1.02);
      x.font = `${fs}px ${ROMAN}`;
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      lines.forEach((l, i) => {
        const y = Hh / 2 + (i - (lines.length - 1) / 2) * fs * 0.95 + fs * 0.3,
          g = x.createLinearGradient(0, y - fs * 0.75, W * 0.2, y + fs * 0.2);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, "#cfcfcf");
        x.fillStyle = g;
        x.fillText(l, W / 2, y);
      });
    };
    let sep = 3;
    for (let k = 0; k < 3; k++) {
      const s = strokes(fn, w, h, b.x, b.y + (b.h - h) / 2, {
          sep,
          seg: Math.max(3, sep * 1.35),
          maxw: sep * 1.05,
          minw: 0.5,
          bend: 9,
          blur: 5,
          lo: 0.05,
        }),
        m = s.length / 4;
      if (k == 2 || (m <= N && m > N * 0.8))
        return m > N ? s.slice(0, N * 4) : s;
      sep = Math.min(5, Math.max(1.5, sep * Math.sqrt(m / N) * 1.03));
    }
  };
  const forms = {
    Hand: () => H,
    Testudo: () => {
      const w = b.w * (small ? 1 : 0.92),
        h = Math.min(b.h * 0.86, w * 1.02),
        cols = 4,
        rows = 2;
      return strokes(
        (x, W, Hh) => {
          const sw = W / cols,
            sh = Hh / rows;
          for (let r = 0; r < rows; r++)
            for (let i = 0; i < cols; i++) {
              const X = i * sw + 4,
                Y = r * sh + 5,
                w = sw - 8,
                h = sh - 10,
                mx = X + w / 2,
                my = Y + h / 2,
                g = x.createLinearGradient(X, 0, X + w, 0);
              g.addColorStop(0, gr(0.34));
              g.addColorStop(0.3, gr(1));
              g.addColorStop(0.62, gr(0.62));
              g.addColorStop(1, gr(0.2));
              x.fillStyle = g;
              x.beginPath();
              x.roundRect(X, Y, w, h, 12);
              x.fill();
              x.strokeStyle = gr(0);
              x.lineWidth = small ? 2.5 : 5;
              x.beginPath();
              x.roundRect(
                X + w * 0.09,
                Y + w * 0.09,
                w * 0.82,
                h - w * 0.18,
                7,
              );
              x.stroke();
              x.fillStyle = gr(0);
              for (const v of [-1, 1]) {
                x.beginPath();
                x.moveTo(mx, my + v * w * 0.24);
                x.lineTo(mx + w * 0.1, my + v * h * 0.3);
                x.lineTo(mx + w * 0.03, my + v * h * 0.29);
                x.lineTo(mx, my + v * h * 0.4);
                x.lineTo(mx - w * 0.03, my + v * h * 0.29);
                x.lineTo(mx - w * 0.1, my + v * h * 0.3);
                x.fill();
                for (const u of [-1, 1]) {
                  x.beginPath();
                  x.moveTo(mx + u * w * 0.2, my + v * w * 0.14);
                  x.quadraticCurveTo(
                    mx + u * w * 0.36,
                    my + v * w * 0.2,
                    mx + u * w * 0.35,
                    my + v * h * 0.33,
                  );
                  x.quadraticCurveTo(
                    mx + u * w * 0.26,
                    my + v * h * 0.2,
                    mx + u * w * 0.13,
                    my + v * w * 0.21,
                  );
                  x.fill();
                }
              }
              x.beginPath();
              x.arc(mx, my, w * 0.215, 0, TAU);
              x.fill();
              const q = x.createRadialGradient(
                mx - w * 0.06,
                my - w * 0.07,
                1,
                mx,
                my,
                w * 0.18,
              );
              q.addColorStop(0, "#fff");
              q.addColorStop(0.6, gr(0.75));
              q.addColorStop(1, gr(0.18));
              x.fillStyle = q;
              x.beginPath();
              x.arc(mx, my, w * 0.175, 0, TAU);
              x.fill();
            }
        },
        w,
        h,
        b.x + (b.w - w) / 2,
        b.y + (b.h - h) / 2,
        {
          sep: small ? 2.7 : 3.8,
          seg: small ? 4 : 4.6,
          maxw: small ? 2.5 : 3.7,
          bend: 10,
          blur: 5,
          ang: -0.22,
          lo: 0.08,
          gam: 1.1,
        },
      );
    },
    Wedge: () => {
      const hh = Math.min(b.h * 0.96, b.w * 0.95) / 2,
        x1 = b.x + b.w * 0.98,
        my = b.y + b.h * 0.5;
      let s;
      for (let k = small ? 7 : 9; k > 3; k *= 0.94) {
        s = [];
        const L = b.w * 0.96 - hh * 0.35;
        for (let u = 0, c = 0; u < L; u += k, c++) {
          if (c % 14 > 11) continue;
          const n = Math.floor(((u / L) * hh) / k);
          for (let j = -n; j <= n; j++)
            if ((Math.abs(j) + 5) % 11 != 10)
              s.push(
                x1 - u - Math.abs(j) * k * 0.35,
                my + j * k,
                0,
                ARR + k * 0.082,
              );
        }
        if (s.length / 4 > N * 0.9) break;
      }
      return s;
    },
    Ring: () => {
      const s = [],
        r1 = Math.min(b.w, b.h) * 0.49,
        r0 = r1 * 0.4,
        k = Math.sqrt((Math.PI * (r1 * r1 - r0 * r0) * 0.8) / N),
        mx = b.x + b.w * 0.52,
        my = b.y + b.h * 0.5;
      let j = 0;
      for (let r = r1; r > r0; r -= k, j++) {
        if (j % 9 == 8) continue;
        const m = Math.floor((TAU * r) / k);
        for (let i = 0; i < m; i++) {
          const a = (i / m) * TAU + j * 0.03;
          if (((a * 16) / TAU) % 1 < 0.07) continue;
          s.push(
            mx + Math.cos(a) * r,
            my + Math.sin(a) * r,
            a + Math.PI / 2 + (((j / 9) | 0) % 2) * Math.PI,
            ARR + k * 0.082,
          );
        }
      }
      return s.slice(0, N * 4);
    },
    Scatter: () => {
      const s = [],
        words = $$("[data-words]", el).map((e) => box(e, c));
      for (let i = 0; i < N / 3; i++) {
        const X = R() * P.W,
          Y = R() * P.H;
        if (
          !words.some(
            (q) =>
              X > q.x - 18 &&
              X < q.x + q.w + 18 &&
              Y > q.y - 18 &&
              Y < q.y + q.h + 18,
          )
        )
          s.push(
            X,
            Y,
            Math.sin(X * 0.006) * 2 + Math.cos(Y * 0.008) * 2,
            ARR + 0.7 + R() * 0.3,
          );
      }
      return s;
    },
  };
  const go = (m, t) => {
    b = B();
    mode = m;
    const s = t ? word(t) : forms[m]();
    if (!s || !s.length) return;
    P.order(s, {
      from: () => [b.x + R() * b.w, P.H + 20, 0, 0],
      delay: (x) => R() * 0.18 + (Math.abs(x - b.x) / P.W) * 0.22,
    });
    press(
      chips,
      chips.find((q) => !t && q.dataset.order == m),
    );
    pluck(t ? 196 : 147, 0.1, 1.6);
    pluck(t ? 294 : 220, 0.07, 1.9);
  };
  const obey = (t) => {
    const k = Object.keys(forms).find(
      (k) => k.toLowerCase() == t.toLowerCase(),
    );
    go(k || "Word", k ? null : t);
  };
  chips.forEach((q) =>
    q.addEventListener("click", () => {
      inp.value = "";
      go(q.dataset.order);
    }),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = inp.value.trim();
    t ? obey(t) : go("Hand");
  });
  let tm;
  inp.addEventListener("input", () => {
    clearTimeout(tm);
    tm = setTimeout(() => {
      const t = inp.value.trim();
      if (t) obey(t);
      else if (mode != "Hand") go("Hand");
    }, 380);
  });
  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a,button,input,form")) return;
    const [x, y] = at(e, c);
    P.blast(x, y, small ? 130 : 230);
    pluck(98, 0.12, 1.4);
  });
  let lx = cx - b.w * 0.4,
    ly = cy,
    la = 0,
    rt = 0;
  const nf = new Intl.NumberFormat("en");
  return {
    tick(dt, t) {
      if (c.clientWidth != P.W || c.clientHeight != P.H) {
        P.fit();
        b = B();
        P.order(mode == "Hand" || !forms[mode] ? hand() : forms[mode](), {
          now: 1,
        });
      }
      /* the gold one leads: it follows your pointer, or circles the work */
      const p = P.p,
        tx = p.on ? p.x : b.x + b.w * 0.55 + Math.cos(t * 0.2) * b.w * 0.5,
        ty = p.on ? p.y : b.y + b.h * 0.46 + Math.sin(t * 0.3) * b.h * 0.36,
        dx = tx - lx,
        dy = ty - ly,
        k = Math.min(
          1 - Math.exp(-dt * (p.on ? 3.5 : 1.2)),
          (dt * 380) / (Math.hypot(dx, dy) + 1),
        );
      lx += dx * k;
      ly += dy * k;
      if (dx * dx + dy * dy > 4) {
        const q = Math.atan2(dy, dx) - la;
        la += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 4);
      }
      P.step(dt);
      P.draw();
      dart(P.x, lx, ly, la, small ? 1.7 : 2.1, GOLD);
      if (t - rt > 0.25 && ro) {
        rt = t;
        const mv = Math.min(P.count, P.moving);
        ro.textContent = `${nf.format(P.count)} agents. ${mv > P.count * 0.05 ? nf.format(mv) + " on the move" : nf.format(P.count - mv) + " holding"}.`;
      }
    },
  };
};
