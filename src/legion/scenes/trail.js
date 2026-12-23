import { $, $$, CALM, D, clamp } from "../engine";

/*
 * Someone has walked from LookOut past Flamingo to Radiokey. The way is worked
 * out from where the words actually are, so it goes round them, and the steps
 * are taken one at a time as you come down the page.
 */

const NS = "http://www.w3.org/2000/svg";
/* the sole of a caliga, toes up: a left foot, 27 units long */
const SOLE =
  "M-1.4-13.4C2.6-14 5.2-10.4 5-5.6 4.8-2.4 3.4-.4 3 2.6L-3 3.2C-3.4.2-5.4-2-5.6-5.8-5.8-10-4.6-13-1.4-13.4Z";
const HEEL =
  "M-2.9 5.4 2.9 4.8C3.8 8.4 3.6 13.2.2 13.4-3.4 13.6-3.9 9.4-2.9 5.4Z";
const STUDS = [
  [-1.2, -10.4],
  [-3, -6.8],
  [0, -6.6],
  [2.7, -7],
  [-1.6, -2.8],
  [1.2, -3],
  [0, 9],
];

export const trail = async (el) => {
  const root = el.parentElement;
  const [look, flam, radio] = $$("article", root);
  await D.fonts.ready;

  /* a box in the page's own px; offsets do not see the scroll transforms */
  const box = (...els) => {
    const all = els.map((e) => {
      let l = 0;
      let t = 0;
      for (let q = e; q && q !== root; q = q.offsetParent) {
        l += q.offsetLeft;
        t += q.offsetTop;
      }
      return [l, t, l + e.offsetWidth, t + e.offsetHeight];
    });
    return {
      l: Math.min(...all.map((q) => q[0])),
      t: Math.min(...all.map((q) => q[1])),
      r: Math.max(...all.map((q) => q[2])),
      b: Math.max(...all.map((q) => q[3])),
    };
  };
  const words = (card) => box($("h2", card), ...$$("p, button", card));

  let W, H, steps;
  const route = () => {
    const a = box(...$$("p, button", $("[data-word]", look).parentElement));
    const b = words(flam);
    const c = words(radio);
    const head = box($("canvas", flam));
    const lyre = box($("canvas", radio));
    if (W <= 760) {
      const lane = W - 34; // kept free to the right of the words
      return [
        [W * 0.3, a.t - 62],
        [W * 0.66, a.t - 46],
        [lane, a.t + 24],
        [lane - 6, a.b - 10],
        [W * 0.8, (a.b + b.t) / 2 - 4],
        [lane - 22, b.t - 6],
        [lane, b.t + 70],
        [lane - 4, b.b],
        [W * 0.8, head.t + 90],
        [W * 0.5, head.b - 120],
        [W * 0.3, head.b + 4],
        [W * 0.62, c.t - 26],
        [lane, c.t + 50],
        [lane - 4, c.b - 30],
        [W * 0.62, lyre.t - 2],
      ];
    }
    const side = Math.min(b.r + 76, W - 34);
    return [
      [a.l + 34, a.b + 44],
      [a.l + 190, a.b + 78],
      [(a.r + b.l) / 2, Math.min(a.b + 92, b.t - 50)],
      [b.l + (b.r - b.l) * 0.45, b.t - 58],
      [side - 14, b.t + 8],
      [side, (b.t + b.b) / 2 + 20],
      [b.r - 40, b.b + 62],
      [b.l + 20, b.b + 128],
      [Math.max(head.r - 10, b.l - 90), b.b + 230],
      [c.r + 84, c.t - 10],
      [c.r + 52, (c.t + c.b) / 2 + 10],
      [c.r + 40, c.b + 50],
      [(c.r + lyre.l) / 2 + 40, c.b + 150],
      [lyre.l + 34, c.b + 214],
    ];
  };

  const build = () => {
    W = root.offsetWidth;
    H = root.offsetHeight;
    const small = W <= 760;
    const way = route();
    const at = (i) => way[clamp(i, 0, way.length - 1)];
    const path = [];
    let length = 0;
    for (let i = 0; i < way.length - 1; i++)
      for (let k = 0; k < 24; k++) {
        const t = k / 24;
        const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        const here = [0, 1].map(
          (n) =>
            q[n] +
            0.5 *
              t *
              (r[n] -
                p[n] +
                t *
                  (2 * p[n] -
                    5 * q[n] +
                    4 * r[n] -
                    s[n] +
                    t * (3 * (q[n] - r[n]) + s[n] - p[n]))),
        );
        const last = path[path.length - 1];
        if (last) length += Math.hypot(here[0] - last[0], here[1] - last[1]);
        path.push([...here, length]);
      }

    /* never on a word or a control, and behind the head rather than across it */
    const blocked = $$("h2, p, a, button", root).map((e) => box(e));
    if (small) {
      const h = box($("canvas", flam));
      blocked.push({ l: h.l + 30, r: h.r - 30, t: h.t, b: h.b - 8 });
    }
    const clear = (x, y) =>
      !blocked.some(
        (q) => x > q.l - 16 && x < q.r + 16 && y > q.t - 14 && y < q.b + 14,
      );

    const svg = D.createElementNS(NS, "svg");
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    const stride = small ? 25 : 33;
    const scale = small ? 0.8 : 1;
    const seen = steps ? steps.filter((s) => s.on).length : 0;
    steps = [];
    let k = 1;
    for (let d = 0, n = 0; d < length; d += stride, n++) {
      while (k < path.length - 1 && path[k][2] < d) k++;
      const [ax, ay, a0] = path[k - 1];
      const [bx, by, b0] = path[k];
      const t = clamp((d - a0) / (b0 - a0 || 1), 0, 1);
      const turn = Math.atan2(by - ay, bx - ax);
      const foot = n % 2 ? 1 : -1; // right, left
      const off = foot * 9 * scale;
      const x = ax + (bx - ax) * t - Math.sin(turn) * off;
      const y = ay + (by - ay) * t + Math.cos(turn) * off;
      if (!clear(x, y)) continue;
      const g = D.createElementNS(NS, "g");
      // toes a little out, as people walk
      const deg = (turn * 180) / Math.PI + 90 + foot * 7;
      g.setAttribute(
        "transform",
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${foot * scale} ${scale})`,
      );
      for (const d of [SOLE, HEEL]) {
        const p = D.createElementNS(NS, "path");
        p.setAttribute("d", d);
        g.append(p);
      }
      for (const [cx, cy] of STUDS) {
        const c = D.createElementNS(NS, "circle");
        c.setAttribute("cx", cx);
        c.setAttribute("cy", cy);
        c.setAttribute("r", 0.85);
        g.append(c);
      }
      svg.append(g);
      steps.push({ g, y, on: false });
    }
    el.replaceChildren(svg);
    for (let i = 0; i < steps.length; i++) if (CALM || i < seen) step(i);
  };
  const step = (i) => {
    steps[i].on = true;
    steps[i].g.setAttribute("data-on", "");
  };
  build();

  let next = 0;
  let rest = 0;
  return {
    tick(dt) {
      if (root.offsetWidth !== W || root.offsetHeight !== H) build();
      if (CALM) return;
      while (next < steps.length && steps[next].on) next++;
      if (next >= steps.length || (rest -= dt) > 0) return;
      const reach = innerHeight * 0.74 - root.getBoundingClientRect().top;
      const behind = steps.filter((s) => !s.on && s.y < reach).length;
      if (!behind || steps[next].y > reach) return;
      step(next);
      rest = behind > 14 ? 0.03 : 0.085; // hurries if you are far ahead
    },
  };
};
