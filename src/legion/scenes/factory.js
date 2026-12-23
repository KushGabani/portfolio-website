import { D, CALM, TAU, R, clamp, $, chime, GOLD, at, gr } from "../engine";
import { draught } from "../scroll";
import { art } from "./factory-art";
/* ---------- the factory: wheels drive a bench, the bench feeds a column ---------- */
export const factory = async (el) => {
  const c = $("canvas", el),
    btn = $("[data-turn]", el),
    x = c.getContext("2d");
  let W,
    H,
    sc,
    ox,
    oy,
    R,
    D,
    wheels,
    parts,
    back,
    front,
    houses,
    ink,
    bg,
    L,
    Rt;
  const ease = (u) => {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  };
  /* everything is laid out on a drawing of fixed size, then scaled to the canvas */
  const plan = () =>
    W > 760
      ? {
          w: 1440,
          h: 620,
          m: 10,
          q: 1,
          bt: 480,
          gr: 600,
          P: 230,
          beam: 26,
          xp: 1055,
          col: 1232,
          mast: 1384,
          tools: [360, 610, 860],
          gears: [
            { z: 38, x: 320, y: 306, n: 8 },
            { z: 26, n: 7, a: 0.1 },
            { z: 20, n: 6, a: -0.12 },
          ],
        }
      : {
          w: 390,
          h: 360,
          m: 4.6,
          q: 0.52,
          bt: 272,
          gr: 340,
          P: 150,
          beam: 10,
          xp: 266,
          col: 336,
          mast: 383,
          tools: [85, 216],
          gears: [
            { z: 38, x: 96, y: 196, n: 8 },
            { z: 26, n: 6, a: 0.34 },
          ],
        };
  const { sheet, path, line, solid, hatch, beam, gear, stones } = art(() => ({
    R,
    sc,
    ink,
    bg,
    W,
    q: D.q,
  }));
  /* ---- the still parts ---- */
  const rear = () =>
    sheet(Rt - L, D.h, (g) => {
      g.translate(-L, 0);
      const { gr: G, bt, q, beam: by, mast, col } = D;
      g.globalAlpha = 0.55;
      for (const w of wheels) {
        const d = w.r * 0.5;
        beam(g, [w.x - d, G], [w.x - 5 * q, w.y], 13 * q);
        beam(g, [w.x + d, G], [w.x + 5 * q, w.y], 13 * q);
        beam(
          g,
          [w.x - d * 0.55, w.y + (G - w.y) * 0.55],
          [w.x + d * 0.55, w.y + (G - w.y) * 0.55],
          9 * q,
        );
      }
      g.globalAlpha = 0.8;
      beam(g, [mast, G], [mast, by - 14 * q], 18 * q);
      beam(g, [mast, by + 92 * q], [mast - 92 * q, by], 11 * q);
      beam(g, [D.xp - 56 * q, by], [mast + 14 * q, by], 13 * q);
      g.globalAlpha = 1;
    });
  const fore = () =>
    sheet(Rt - L, D.h, (g) => {
      g.translate(-L, 0);
      const { gr: G, bt, q, xp } = D,
        end = xp + 46 * q,
        low = bt + 52 * q;
      for (let X = end - 20 * q, i = 0; X > L - 200; X -= 210 * q, i++) {
        beam(g, [X, low], [X, G], 15 * q);
        beam(g, [X - 4 * q, low + 4 * q], [X - 150 * q, G], 7 * q);
      }
      const p = [
        [L - 2, bt + 9 * q],
        [end, bt + 9 * q],
        [end, low - 6 * q],
        [L - 2, low - 6 * q],
      ];
      path(g, p);
      solid(g, 1.5);
      hatch(
        g,
        [
          [L, bt + 11 * q],
          [end, bt + 11 * q],
          [end, bt + 19 * q],
          [L, bt + 19 * q],
        ],
        0,
        3,
        1.3,
      );
      hatch(
        g,
        [
          [L, low - 19 * q],
          [end, low - 19 * q],
          [end, low - 7 * q],
          [L, low - 7 * q],
        ],
        0,
        3.4,
        0.7,
      );
      line(g, [L, G], [Rt, G], 2);
      for (const [dy, len, gap, wd] of [
        [4, 46, 9, 1.2],
        [8, 28, 22, 0.8],
        [13, 14, 36, 0.6],
      ])
        for (let X = L + dy * 7; X < Rt; X += len + gap)
          line(g, [X, G + dy * q], [X + len, G + dy * q], wd);
    });

  /* a stone tunnel on the belt: a piece goes in and comes out changed */
  const housing = () =>
    sheet(Rt - L, D.h, (g) => {
      g.translate(-L, 0);
      const { bt, q, tools } = D;
      tools.forEach((t, i) => {
        const hw = i == tools.length - 1 ? 80 : 64,
          mw = 34;
        g.save();
        g.translate(t, bt);
        g.scale(q, q);
        const shell = () => {
          g.beginPath();
          g.moveTo(-hw, 0);
          g.lineTo(-hw, -96);
          g.quadraticCurveTo(0, -150, hw, -96);
          g.lineTo(hw, 0);
          g.closePath();
        };
        shell();
        solid(g, 2.2);
        /* courses of dressed stone, shaded on the far side */
        g.save();
        shell();
        g.clip();
        for (let y = -19, r = 0; y > -96; y -= 19, r++) {
          line(g, [-hw, y], [hw, y], 1);
          for (let X = -hw + (r % 2 ? 14 : 28); X < hw; X += 28)
            line(g, [X, y], [X, y + 19], 1);
        }
        for (let X = hw - 20; X < hw; X += 4)
          line(g, [X, -96], [X, 0], 0.8 + (X - hw + 20) * 0.07);
        g.restore();
        /* the crown: wedge stones under the roof, above a cornice */
        g.beginPath();
        g.moveTo(-hw, -96);
        g.quadraticCurveTo(0, -150, hw, -96);
        g.closePath();
        solid(g, 1.8);
        g.beginPath();
        g.moveTo(-hw + 13, -96);
        g.quadraticCurveTo(0, -130, hw - 13, -96);
        g.lineWidth = 1.2;
        g.stroke();
        for (let k = 1; k < 10; k++) {
          const u = k / 10,
            v = 1 - u,
            px = (a) => v * v * -a + u * u * a,
            py = (a, b) => v * v * a + 2 * u * v * b + u * u * a;
          line(g, [px(hw), py(-96, -150)], [px(hw - 13), py(-96, -130)], 1.2);
        }
        line(g, [-hw - 5, -96], [hw + 5, -96], 3.4);
        line(g, [-hw - 3, -91], [hw + 3, -91], 1);
        line(g, [-hw - 4, -2], [hw + 4, -2], 3);
        /* the mouth */
        const arch = (r) => {
          g.beginPath();
          g.moveTo(-r, 0);
          g.lineTo(-r, -44);
          g.arc(0, -44, r, Math.PI, TAU);
          g.lineTo(r, 0);
          g.closePath();
        };
        arch(mw + 11);
        solid(g, 1.6);
        for (let k = 1; k < 8; k++) {
          const a = Math.PI + (k * Math.PI) / 8,
            C = Math.cos(a),
            S = Math.sin(a);
          line(
            g,
            [C * mw, S * mw - 44],
            [C * (mw + 11), S * (mw + 11) - 44],
            1.3,
          );
        }
        arch(mw);
        solid(g, 2);
        g.fillStyle = ink;
        g.restore();
      });
    });

  const set = () => {
    W = c.clientWidth;
    H = c.clientHeight;
    R = Math.min(2, devicePixelRatio || 1);
    c.width = W * R;
    c.height = H * R;
    const st = getComputedStyle(c);
    ink = st.color;
    bg = st.backgroundColor;
    D = plan();
    /* on a wide page the belt has a longer run-up, under the words */
    const lead = W > 1180 ? Number(c.dataset.lead) || 0 : 0;
    sc = Math.min(W / (D.w + lead), H / D.h);
    ox = (W - (D.w + lead) * sc) / 2 + lead * sc;
    oy = H - D.h * sc;
    L = -ox / sc;
    Rt = (W - ox) / sc;
    wheels = D.gears.map((q) => ({ ...q }));
    wheels.forEach((w, i) => {
      if (i) {
        const a = wheels[i - 1],
          d = ((a.z + w.z) * D.m) / 2;
        w.x = a.x + Math.cos(w.a) * d;
        w.y = a.y + Math.sin(w.a) * d;
      }
      gear(w, D.m);
    });
    parts = stones();
    back = rear();
    front = fore();
    houses = housing();
    btn.style.left = ox + wheels[0].x * sc + "px";
  };
  set();

  /* belt travel s is the only state: wheels, stones, hoist and column all follow from it */
  const IN = -80,
    CYCLE = 8,
    RB = 300,
    IDLE = TAU / 26.6,
    CAP = 1,
    lift = () => D.P * 0.75,
    done = () => 5 * D.P + D.xp + lift() - IN;
  let s = done() + (CALM ? (D.w > 400 ? 0.08 : 0.83) : -2.55) * D.P,
    om = CALM ? 0 : IDLE,
    drag = null,
    dirty = 1;
  const stamp = (S, X, Y, sx = 1) =>
    x.drawImage(S.img, X - (S.w * sx) / 2, Y - S.h + 10 * D.q, S.w * sx, S.h);
  const draw = () => {
    const { q, bt, gr: G, P, xp, col, beam: by, m, tools } = D,
      k = R * sc,
      Lh = lift();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox * R, oy * R);
    x.strokeStyle = x.fillStyle = ink;
    x.lineJoin = "round";
    x.drawImage(back, L, 0, Rt - L, D.h);
    /* meshing: each wheel's angle follows from the one that drives it */
    let th = s / RB;
    wheels.forEach((w, i) => {
      if (i) {
        const a = wheels[i - 1];
        th = w.a + Math.PI - ((0.5 - ((w.a - th) * a.z) / TAU) * TAU) / w.z;
      }
      x.save();
      x.translate(w.x, w.y);
      x.rotate(th);
      x.drawImage(w.img, -w.half, -w.half, w.half * 2, w.half * 2);
      x.restore();
      /* the light stays put while the wheel turns */
      const g = x.createLinearGradient(
          w.x - w.r * 0.6,
          w.y - w.r * 0.8,
          w.x + w.r * 0.6,
          w.y + w.r * 0.8,
        ),
        clear = bg.replace("rgb(", "rgba(").replace(")", ",");
      g.addColorStop(0.3, clear + "0)");
      g.addColorStop(1, clear + ".62)");
      x.fillStyle = g;
      x.beginPath();
      x.arc(w.x, w.y, w.half, 0, TAU);
      x.fill();
      x.fillStyle = ink;
    });
    x.drawImage(front, L, 0, Rt - L, D.h);
    /* the belt and its pulleys */
    const end = xp + 46 * q,
      low = bt + 52 * q,
      pr = 11 * q + 2;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(L, bt);
    x.lineTo(end, bt);
    x.moveTo(L, bt + 8 * q);
    x.lineTo(end, bt + 8 * q);
    x.moveTo(L, low);
    x.lineTo(end, low);
    x.stroke();
    x.lineWidth = 1.4;
    x.beginPath();
    const cl = 26 * q;
    for (let X = end - ((((end - s) % cl) + cl) % cl); X > L; X -= cl) {
      x.moveTo(X, bt + 1);
      x.lineTo(X - 4 * q, bt + 8 * q - 1);
    }
    x.stroke();
    for (let X = end; X > L; X -= 420 * q) {
      const py = (bt + low) / 2,
        r = (low - bt) / 2;
      x.beginPath();
      x.arc(X, py, r, 0, TAU);
      x.fillStyle = bg;
      x.fill();
      x.fillStyle = ink;
      x.lineWidth = 2.2;
      x.stroke();
      x.beginPath();
      x.arc(X, py, pr / 2, 0, TAU);
      x.stroke();
      x.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = s / r + (i * TAU) / 5;
        x.moveTo(X + (Math.cos(a) * pr) / 2, py + (Math.sin(a) * pr) / 2);
        x.lineTo(X + Math.cos(a) * (r - 2), py + Math.sin(a) * (r - 2));
      }
      x.stroke();
    }
    /* stones on the bench; each housing they have passed has worked them one step */
    const kinds =
      wheels.length > 2
        ? [parts.rough, parts.square, parts.drum, parts.flute]
        : [parts.rough, parts.square, parts.flute];
    for (
      let j = Math.floor((s - (xp - IN)) / P);
      j * P <= s - (L - 90 - IN);
      j++
    ) {
      const k8 = ((j % CYCLE) + CYCLE) % CYCLE,
        X = IN + s - j * P;
      if (k8 > 5 || X > xp || X < L - 90) continue;
      let i = 0;
      while (i < tools.length && X > tools[i]) i++;
      stamp(k8 == 5 && i == tools.length ? parts.cap : kinds[i], X, bt);
    }
    x.drawImage(houses, L, 0, Rt - L, D.h);
    /* the column: stacked, shown off, carted away */
    const one = CYCLE * P,
      cyc = Math.ceil((s - done() - 2 * P) / one),
      dn = done() + cyc * one,
      away = ease((s - dn - 1.2 * P) / (0.8 * P)) * (Rt - col + 110 * q),
      born = ease((s - (dn - one) - 2 * P) / (0.5 * P));
    const top = (n) => G - 52 * q - Math.min(n, 5) * (parts.drum.H - 4 * q),
      CX = col + away;
    x.save();
    x.beginPath();
    x.rect(L, 0, Rt - L, G + 1);
    x.clip();
    stamp(parts.foot, CX, G + (1 - born) * 56 * q);
    x.restore();
    let hx = xp,
      hy = bt - parts.drum.H - 26 * q,
      carried = null,
      carry;
    for (let k8 = 0; k8 < 6; k8++) {
      const X = IN + s - (cyc * CYCLE + k8) * P,
        u = (X - xp) / Lh,
        S = k8 == 5 ? parts.cap : parts.flute,
        sx = k8 == 5 ? 1 : 1 - k8 * 0.022;
      if (u >= 1) stamp(S, CX, top(k8), sx);
      else if (u > 0) {
        const hi = Math.min(bt - 22 * q, top(k8) - 16 * q),
          px = xp + (col - xp) * ease((u - 0.3) / 0.42),
          py =
            u < 0.5
              ? bt + (hi - bt) * ease(u / 0.32)
              : hi + (top(k8) - hi) * ease((u - 0.7) / 0.3);
        carried = S;
        carry = [px, py, sx];
        hx = px;
        hy = py - S.H;
      }
    }
    /* the hoist goes back for the next one */
    if (!carried) {
      let j = Math.floor((s - (xp + Lh - IN)) / P);
      while (((j % CYCLE) + CYCLE) % CYCLE > 5) j--;
      const k8 = ((j % CYCLE) + CYCLE) % CYCLE,
        u = (IN + s - j * P - xp - Lh) / (0.25 * P),
        e = ease(u);
      if (u < 1) {
        const y0 = top(k8) - (k8 == 5 ? parts.cap.H : parts.drum.H);
        hx = col + (xp - col) * e;
        hy = y0 + (hy - y0) * e - Math.sin(e * Math.PI) * 24 * q;
      }
    }
    const eye = Math.max(by + 22 * q, hy - 20 * q),
      hw = (carried == parts.cap ? 56 : 32) * q;
    line(x, [hx - 3 * q, by + 8 * q], [hx - 3 * q, eye], 1.3);
    line(x, [hx + 3 * q, by + 8 * q], [hx + 3 * q, eye], 1.3);
    if (carried) stamp(carried, ...carry);
    for (const d of [-9, 9]) {
      x.beginPath();
      x.arc(hx + d * q, by + 8 * q, 6 * q, 0, TAU);
      solid(x, 1.8);
    }
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(hx - hw, hy + 4 * q);
    x.lineTo(hx, eye);
    x.lineTo(hx + hw, hy + 4 * q);
    x.stroke();
    x.beginPath();
    x.arc(hx, eye, 5 * q, 0, TAU);
    solid(x, 2);
    /* the crank: the one thing made to be touched */
    const w = wheels[0],
      a = s / RB + 2.4,
      cr = w.r * 0.5,
      ex = w.x + Math.cos(a) * cr,
      ey = w.y + Math.sin(a) * cr;
    x.strokeStyle = GOLD;
    x.lineCap = "round";
    line(x, [w.x, w.y], [ex, ey], 13 * q);
    x.strokeStyle = bg;
    line(x, [w.x, w.y], [ex, ey], 4 * q);
    x.strokeStyle = GOLD;
    x.beginPath();
    x.arc(w.x, w.y, 10 * q, 0, TAU);
    solid(x, 4 * q);
    x.beginPath();
    x.arc(ex, ey, 16 * q, 0, TAU);
    x.fillStyle = GOLD;
    x.fill();
    x.strokeStyle = bg;
    x.lineWidth = 2 * q;
    x.beginPath();
    x.arc(ex, ey, 10 * q, 0, TAU);
    x.stroke();
    x.beginPath();
    x.arc(ex, ey, 4 * q, 0, TAU);
    x.stroke();
    x.lineCap = "butt";
    x.strokeStyle = x.fillStyle = ink;
  };

  /* turning it by hand */
  const grab = (e) => {
    const [a, b] = at(e, c),
      w = wheels[0],
      dx = (a - ox) / sc - w.x,
      dy = (b - oy) / sc - w.y;
    return { on: Math.hypot(dx, dy) < w.half + 6, a: Math.atan2(dy, dx) };
  };
  c.addEventListener("pointerdown", (e) => {
    const g = grab(e);
    if (!g.on || e.button) return;
    c.setPointerCapture(e.pointerId);
    drag = { last: g.a, todo: 0 };
    om = 0;
    c.style.cursor = "grabbing";
    chime(e);
  });
  c.addEventListener(
    "pointermove",
    (e) => {
      const g = grab(e);
      if (!drag) {
        c.style.cursor = g.on ? "grab" : "";
        return;
      }
      let d = g.a - drag.last;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      drag.last = g.a;
      drag.todo = clamp(drag.todo + d, -1, 1);
    },
    { passive: true },
  );
  const drop = () => {
    drag = null;
    c.style.cursor = "";
  };
  c.addEventListener("pointerup", drop);
  c.addEventListener("pointercancel", drop);
  c.addEventListener(
    "touchstart",
    (e) => {
      if (grab(e.touches[0]).on) e.preventDefault();
    },
    { passive: false },
  );
  btn.addEventListener("click", (e) => {
    om = CAP;
    chime(e);
  });

  return {
    tick(dt) {
      if (c.clientWidth != W || c.clientHeight != H) {
        const f = (s - done()) / D.P;
        set();
        s = done() + f * D.P;
        dirty = 1;
      }
      const rest = CALM ? 0 : IDLE;
      let step;
      if (drag) {
        step = clamp(drag.todo, -CAP * dt, CAP * dt);
        drag.todo -= step;
        om += (step / Math.max(dt, 0.001) - om) * Math.min(1, dt * 12);
      } else {
        om += (rest - om) * (1 - Math.exp(-dt * 0.9));
        if (!rest && Math.abs(om) < 0.004) om = 0;
        // the page rolls the wheel as it passes, forwards and back
        step = clamp(om + draught.v / 1100, -1.6, 1.6) * dt;
      }
      if (step || dirty) {
        s += (step * RB * D.P) / 230;
        draw();
        dirty = 0;
      }
    },
  };
};
