import { $$, CALM, D, clamp } from "./engine";

/*
 * What scrolling moves. Everything is read from one scroll position per frame.
 *
 * The markup is already the finished state: until this runs, or if it never
 * does, the page is whole and readable. It only ever moves things by translate,
 * so a canvas keeps its size and the pointer still lands where it points.
 *
 *   data-slab="under"   slips below the slab that covers it (hero)
 *   data-slab="rise"    is uncovered by the slab above it (footer)
 *   data-slab="echelon" its children fall in one behind the other (projects)
 *   data-slab="drift"   hangs a little behind the page (the archive emblem)
 *   data-ink            lettering: engraved hairlines that swell into solid type
 *   data-ink="lines"    the same, cut line by line from the top
 *   data-rule           a line drawn across the page behind a gold leader
 */

/* how fast the page is moving, px per second; the machines feel it */
export const draught = { v: 0 };

const STEP = 56; // how far each rank of the echelon starts behind the last
const ease = (p) => 1 - (1 - p) ** 3;

const topOf = (el) => {
  let y = 0;
  for (let e = el; e; e = e.offsetParent) y += e.offsetTop;
  return y;
};
const shift = (el, y) => {
  el.style.transform =
    Math.abs(y) < 0.05 ? "" : `translate3d(0,${y.toFixed(2)}px,0)`;
};

const MOVES = {
  under({ el, y, h, still }, top, vh, on, wide, roomy) {
    // a hero taller than the screen is read to its end first
    const gone = top - y - Math.max(0, h - still);
    shift(el, clamp(gone, 0, h) * (roomy ? 0.1 : 0.04) * on);
  },
  rise({ el, y, h }, top, vh, on) {
    const p = clamp((top + vh - y) / Math.min(h, vh), 0, 1);
    shift(el, -(1 - p) * 0.1 * h * on);
  },
  echelon({ el, y }, top, vh, on, wide) {
    const p = ease(clamp((top + vh - y) / (vh * 0.8), 0, 1));
    [...el.children].forEach((c, i) =>
      shift(c, wide ? (i + 1) * STEP * (1 - p) * on : 0),
    );
  },
  drift({ el, y, h }, top, vh, on, wide) {
    const p = clamp((y + h / 2 - top - vh / 2) / vh, -1, 1);
    shift(el, wide ? p * -44 * on : 0);
  },
  ink({ el, y, h, lines }, top, vh, on) {
    // the last of it is cut well before it reaches the middle of the screen
    const from = y + (lines ? 0 : h * 0.4) - vh * 0.98;
    const span = lines ? h + vh * 0.26 : vh * 0.42;
    const p = 1 - (1 - clamp((top - from) / span, 0, 1)) * on;
    el.toggleAttribute("data-cutting", p < 1);
    if (p < 1) el.style.setProperty("--ink", p.toFixed(3));
  },
  rule({ el, y }, top, vh, on) {
    const p = 1 - (1 - clamp((top + vh * 0.96 - y) / (vh * 0.6), 0, 1)) * on;
    el.toggleAttribute("data-ruling", p < 1);
    if (p < 1) el.style.setProperty("--ruled", p.toFixed(4));
  },
};

export function scrolling() {
  if (CALM) return { tick() {}, stop() {} };

  const parts = [
    ...$$("[data-slab]").map((el) => ({ el, move: MOVES[el.dataset.slab] })),
    ...$$("[data-ink]").map((el) => ({
      el,
      move: MOVES.ink,
      lines: el.dataset.ink === "lines",
    })),
    ...$$("[data-rule]").map((el) => ({ el, move: MOVES.rule })),
  ];

  let vh, wide, roomy, width, still;
  let stale = true;
  // offsets ignore transforms, so measuring mid-scroll is safe
  const measure = () => {
    vh = innerHeight;
    wide = innerWidth > 760;
    roomy = innerWidth > 960;
    // a phone's toolbar changes the height mid-scroll; the hero must not hop
    if (width !== innerWidth) still = vh;
    width = innerWidth;
    parts.forEach((p) => {
      p.y = topOf(p.el);
      p.h = p.el.offsetHeight;
      p.still = still;
    });
  };
  const spoil = () => (stale = true);
  const ro = new ResizeObserver(spoil);
  ro.observe(D.body);
  addEventListener("resize", spoil);

  let was = scrollY;
  let drawn = NaN;
  let on = 0; // eased in, so a page opened half way down does not jump
  return {
    tick(dt) {
      const top = scrollY;
      const v = dt ? clamp((top - was) / dt, -4000, 4000) : 0;
      was = top;
      draught.v += (v - draught.v) * (1 - Math.exp(-dt * 9));
      if (Math.abs(draught.v) < 1) draught.v = 0;

      if (!stale && on === 1 && top === drawn) return;
      if (stale) measure();
      stale = false;
      on = Math.min(1, on + dt / 0.6);
      drawn = top;
      parts.forEach((p) => p.move(p, top, vh, on, wide, roomy));
    },
    stop() {
      ro.disconnect();
      removeEventListener("resize", spoil);
      draught.v = 0;
      parts.forEach(({ el, move }) => {
        el.removeAttribute("data-cutting");
        el.removeAttribute("data-ruling");
        if (move === MOVES.echelon)
          [...el.children].forEach((c) => shift(c, 0));
        else if (el.dataset.slab) shift(el, 0);
      });
    },
  };
}
