import {
  $,
  $$,
  CALM,
  D,
  GOLD,
  Plate,
  R,
  ARR,
  at,
  box,
  clamp,
  dart,
  load,
  pen,
  pluck,
  strokes,
} from "../engine";

/*
 * Two hands, after Michelangelo.
 *
 * Two companies wait in wedges either side of a gold leader. When the footer is
 * properly in view they march in and become the hands. After that a ripple runs
 * out from the fingertips now and then, the hands close in as the pointer nears
 * the gap, and everything else (scatter, shock, gold leader) works as in the hero.
 */

const PAD = 24; // the hand canvases bleed this far past the footer on each side
const STUDY = 1400; // width of the study both cut-outs were taken from
const TIPS = { x: 667, y: 413 }; // where the fingertips almost meet, in the study
const LEFT = { x: 0, y: 254, w: 661, h: 333 };
const RIGHT = { x: 677, y: 206, w: 723, h: 370 };

const RIPPLE_SPEED = 620;
const RIPPLE_REST = 7;

export const hands = async (el) => {
  const [cl, cr, cg] = $$("canvas", el);
  const [imgL, imgR] = await Promise.all([
    load(cl.dataset.src),
    load(cr.dataset.src),
  ]);
  await D.fonts.ready;

  const left = new Plate(cl);
  const right = new Plate(cr);
  const both = [left, right];
  let gold, W, H, k, tip, small, posts;

  const layout = () => {
    both.forEach((p) => {
      p.c.style.transform = "";
      p.fit();
    });
    [gold, W, H] = pen(cg);
    small = W < 700;
    const foot = $("[data-colophon]", el).offsetHeight;
    const call = box($("[data-call]", el), cg);
    const top = call.y + call.h;
    k = small ? 0.56 : (W + 28) / STUDY;
    const ox = small ? W / 2 - TIPS.x * k : -14;
    const oy = small
      ? Math.max(top + 40 - RIGHT.y * k, (top + H - foot) / 2 - 396 * k)
      : H - foot - 24 - 587 * k;
    tip = {
      x: ox + TIPS.x * k,
      y: oy + TIPS.y * k,
      top: top + 24,
      bottom: H - foot - 20,
    };

    // a wider screen gets a larger engraving, not more agents
    const z = small ? 1 : Math.max(1, k);
    const o = small
      ? { al: 1, sep: 2.5, seg: 3.6, maxw: 2.3, bend: 9, blur: 4 }
      : {
          al: 1,
          sep: 3.2 * z,
          seg: 4.6 * z,
          maxw: 3 * z,
          bend: 16 * z,
          blur: Math.round(7 * z),
        };
    Object.assign(o, {
      minw: 0.35,
      min: 0,
      lo: 0,
      hi: 1,
      gam: 1.15,
      ang: -0.3,
    });
    both.forEach((p) => {
      p.half = small ? 2.2 : 2.6 * z;
      p.push = small ? 60 : 95;
      p.size = small ? 0.72 : 1.17;
    });
    const engrave = (img, b) =>
      strokes(img, b.w * k, b.h * k, ox + b.x * k + PAD, oy + b.y * k, o);
    posts = [engrave(imgL, LEFT), engrave(imgR, RIGHT)];
  };

  /* a wedge pointing at the gap; whoever does not fit waits beyond the edge */
  const muster = (plate, count, side) => {
    const gap = small ? 7 : 9;
    const reach = tip.x - (small ? 26 : 64);
    const full = Math.min(tip.y - tip.top, tip.bottom - tip.y);
    const spots = [];
    for (let col = 0; spots.length < count; col++) {
      if (col % 12 > 9) continue; // lanes between the ranks
      const back = col * gap;
      const half = Math.floor(
        (full * clamp(0.12 + (back / reach) * 0.95, 0, 1)) / gap,
      );
      for (let row = -half; row <= half && spots.length < count; row++) {
        spots.push([
          PAD + tip.x + side * (tip.x - reach + back),
          tip.y + row * gap,
          side < 0 ? 0 : Math.PI,
          ARR + gap * 0.075,
        ]);
      }
    }
    plate.grow(count, (i) => spots[i]);
    plate.dirty = 1;
  };

  const march = () => {
    both.forEach((p, i) =>
      p.order(posts[i], {
        // the front rank steps off first
        delay: (x) =>
          Math.min(0.9, Math.abs(x - PAD - tip.x) / 900) + R() * 0.12,
      }),
    );
    pluck(147, 0.1, 1.6);
    pluck(220, 0.07, 1.9);
  };

  layout();
  both.forEach((p, i) => muster(p, posts[i].length / 4, i ? 1 : -1));

  let begun = CALM;
  if (CALM) both.forEach((p, i) => p.order(posts[i], { now: 1 }));

  let ripple = null;
  let rest = 1.2;
  let near = 0;
  let touched = false;
  let clock = 0;
  const lead = { x: tip.x, y: tip.y, a: -0.9 };

  const send = (force) => {
    if (!CALM) ripple = { r: 0, force };
  };
  const spread = (dt) => {
    const a = ripple.r;
    const b = (ripple.r += RIPPLE_SPEED * dt);
    const end = small ? 320 : 760;
    const kick = ripple.force * (1 - a / end);
    for (const p of both) {
      for (let i = 0; i < p.n; i++) {
        const dx = p.X[i] - PAD - tip.x;
        const dy = p.Y[i] - tip.y;
        const d = Math.hypot(dx, dy) + 0.1;
        if (d < a || d >= b) continue;
        p.VX[i] += (dx / d) * kick;
        p.VY[i] += (dy / d) * kick;
        p.DL[i] = 0;
        p.S[i] = 1;
      }
    }
    if (b > end) ripple = null;
  };

  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a")) return;
    const [x, y] = at(e, cg);
    both.forEach((p) => p.blast(x + PAD, y, small ? 130 : 230));
    pluck(98, 0.12, 1.4);
  });

  return {
    tick(dt) {
      if (cg.clientWidth !== W || cg.clientHeight !== H) {
        layout();
        both.forEach((p, i) => p.order(posts[i], { now: 1 }));
        both.forEach((p) => (p.dirty = 1));
        begun = true;
      }
      clock += dt;

      if (!begun) {
        const y = cg.getBoundingClientRect().top + tip.y;
        if (y < innerHeight - (small ? 60 : 120)) {
          begun = true;
          march();
        }
      } else if (
        !ripple &&
        left.moving + right.moving < 60 &&
        (rest -= dt) < 0
      ) {
        rest = RIPPLE_REST;
        send(110);
      }
      if (ripple) spread(dt);

      /* the hands breathe, and close in when the pointer nears the gap */
      const p = left.p;
      const px = p.x - PAD;
      const goal = p.on
        ? clamp(1 - Math.hypot(px - tip.x, p.y - tip.y) / 460, 0, 1)
        : 0;
      near += (goal - near) * Math.min(1, dt * 2.5);
      if (near > 0.86 && !touched) {
        touched = true;
        rest = RIPPLE_REST;
        send(190);
        pluck(294, 0.08, 1.8);
        pluck(440, 0.05, 2);
      } else if (near < 0.5) touched = false;
      const m =
        (small ? 4 : 7) * near + (CALM ? 0 : 1.5 + 1.5 * Math.sin(clock * 0.8));
      cl.style.transform = `translate(${0.62 * m}px,${-0.78 * m}px)`;
      cr.style.transform = `translate(${-0.62 * m}px,${0.78 * m}px)`;
      both.forEach((q) => q.tick(dt));

      /* the gold one keeps the gap, or follows you */
      const tx = p.on ? px : tip.x;
      const ty = p.on ? p.y : tip.y + (CALM ? 0 : Math.sin(clock * 1.3) * 2.5);
      const dx = tx - lead.x;
      const dy = ty - lead.y;
      const far = Math.hypot(dx, dy);
      const s = Math.min(1 - Math.exp(-dt * 3.5), (dt * 420) / (far + 1));
      lead.x += dx * s;
      lead.y += dy * s;
      const turn =
        (far > 6 ? Math.atan2(dy, dx) : p.on ? lead.a : -0.9) - lead.a;
      lead.a +=
        Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5);
      gold.clearRect(0, 0, W, H);
      dart(gold, lead.x, lead.y, lead.a, small ? 1.2 : 1.8, GOLD);
    },
  };
};
