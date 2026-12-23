import { CALM, R, clamp, pen, $ } from "../engine";

/*
 * The ground is agents too. There are no edges between the parts of the page:
 * where plum turns to stone, or stone to plum, a swarm in the new colour comes
 * in, closes ranks, and is the ground from there on.
 *
 *   data-front  how far down the swarm has closed up, at even steps across the
 *               canvas, as fractions of its height
 *   data-phone  the same up to 960px wide, if it has to differ
 *   data-depth  how deep the open ranks run ahead of that line, in px
 *   data-from   "top" if it comes in from above; otherwise it rises from below
 */
export const swarm = async (el) => {
  const c = $("canvas", el);
  const points = (s) => s.split(" ").map(Number);
  let front;
  const above = el.dataset.from === "top";
  let x, W, H, ink, small, posts, line;

  const edge = (px) => {
    const u = clamp(px / W, 0, 1) * (front.length - 1);
    const i = Math.min(front.length - 2, Math.floor(u));
    const t = u - i;
    const at = (k) => front[clamp(k, 0, front.length - 1)];
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // Catmull-Rom, so the front sweeps instead of bending
    const y =
      b +
      0.5 *
        t *
        (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)));
    return y * H;
  };

  const build = () => {
    [x, W, H, ink] = pen(c);
    small = W < 700;
    front = points((W <= 960 && el.dataset.phone) || el.dataset.front);
    const gap = small ? 9 : 13;
    const depth = Number(el.dataset.depth) * (small ? 0.6 : 1);
    posts = [];
    line = [];
    for (let px = 0; px <= W + 8; px += 8) line.push([px, edge(px)]);
    for (let row = 0, py = 0; py < H + gap; py += gap * 0.86, row++)
      for (let px = ((row % 2) * gap) / 2; px < W + gap; px += gap) {
        const ahead = above ? py - edge(px) : edge(px) - py;
        if (ahead < -gap * 2 || ahead > depth) continue;
        // full strength at the line, stragglers far out
        const t = 1 - clamp(ahead / depth, 0, 1);
        const wave =
          0.5 +
          0.5 *
            Math.sin(px / 97 + Math.sin(py / 71) * 1.7) *
            Math.cos(py / 53 - px / 211);
        const keep = clamp(t * 1.7 - wave * 0.75 * (1 - t), 0, 1);
        if (R() > keep * 1.6) continue;
        const loose = (1 - t) * gap * 1.1;
        posts.push({
          x: px + (R() - 0.5) * loose,
          y: py + (R() - 0.5) * loose,
          z: (small ? 0.72 : 1) * (0.5 + 2.1 * t ** 3 + keep * 0.35),
          sway: (1 - t) * 7,
        });
      }
  };
  build();

  let clock = 0;
  const draw = () => {
    x.clearRect(0, 0, W, H);
    x.fillStyle = ink;
    x.beginPath();
    line.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a, b));
    x.lineTo(W + 8, above ? 0 : H);
    x.lineTo(0, above ? 0 : H);
    x.closePath();
    x.fill();
    x.beginPath();
    for (const p of posts) {
      const a = -0.5 + 0.7 * Math.sin(p.x / 260 + p.y / 190 + clock * 0.35);
      const s = Math.sin(clock * 0.7 + p.x / 120 - p.y / 90) * p.sway;
      const C = Math.cos(a) * p.z;
      const S = Math.sin(a) * p.z;
      const X = p.x + Math.cos(a) * s;
      const Y = p.y + Math.sin(a) * s;
      x.moveTo(X + 6 * C, Y + 6 * S);
      x.lineTo(X - 4 * C - 3.6 * S, Y - 4 * S + 3.6 * C);
      x.lineTo(X - 2 * C, Y - 2 * S);
      x.lineTo(X - 4 * C + 3.6 * S, Y - 4 * S - 3.6 * C);
    }
    x.fill();
  };
  draw();
  return {
    tick(dt) {
      const resized = c.clientWidth !== W || c.clientHeight !== H;
      if (resized) build();
      if (CALM && !resized) return;
      clock += dt;
      draw();
    },
  };
};
