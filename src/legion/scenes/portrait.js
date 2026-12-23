import { $, ARR, Plate, R, at, chime, load, strokes } from "../engine";

/* where the eyes sit in kush.png, as fractions of its width and height */
const EYES = [
  [0.47, 0.351],
  [0.674, 0.347],
];
const RX = 0.066;
const RY = 0.027;
const inEyes = (u, v) =>
  EYES.some(([x, y]) => ((u - x) / RX) ** 2 + ((v - y) / RY) ** 2 < 1);

/* The portrait, engraved: the same agents in plum ink, thickest where it is
   darkest. It waits until you can see it, then falls in. */
export const portrait = async (el) => {
  const c = $("canvas", el);
  const P = new Plate(c);
  P.push = 46;
  /* an eye is only a few lines tall at the face's pitch, so the eyes have their
     own layer: a finer pass in much shorter strokes */
  const E = new Plate($("[data-eyes]", el));
  E.push = 46;
  E.half = 1.2;
  const im = await load("/legion/kush.png");

  let face;
  let eyes;
  const draw = () => {
    const small = P.W < 420;
    /* leave room around the bust for the agents that drift off it */
    const pad = small ? 14 : 44;
    const k = Math.min((P.W - pad * 2) / im.width, (P.H - pad) / im.height);
    const w = im.width * k;
    const h = im.height * k;
    const left = (P.W - w) / 2;
    const top = (P.H - h) / 2;
    const lines = strokes(im, w, h, 0, 0, {
      inv: 1,
      sep: small ? 2.15 : 2.5,
      seg: small ? 3.4 : 4,
      maxw: small ? 1.9 : 2.25,
      minw: 0.3,
      gam: 1.15,
      lo: 0.08,
      min: 0.05,
      bend: small ? 7 : 10,
      blur: 5,
    });

    /* no edge: toward the foot and the cut shoulders the lines thin out,
       break up and wander into the stone */
    const ramp = (v) => Math.max(0, Math.min(1, v));
    face = [];
    for (let i = 0; i < lines.length; i += 4) {
      let [x, y, angle, width] = [
        lines[i],
        lines[i + 1],
        lines[i + 2],
        lines[i + 3],
      ];
      const u = x / w;
      const v = y / h;
      if (inEyes(u, v)) continue;
      const side = ramp(Math.max((0.26 - u) / 0.26, (u - 0.74) / 0.26));
      const f = ramp(
        Math.max((v - 0.77) / 0.25, side * ramp((v - 0.64) / 0.2)),
      );
      if (f > 0) {
        if (R() < f * f * 0.9) continue;
        const drift = f * f * R() * pad * 1.3;
        x += (u - 0.5) * 2 * drift + (R() - 0.5) * drift;
        y += R() * drift * 0.8;
        angle += (R() - 0.5) * f * 2.4;
        width *= 1 - f * 0.45;
        if (R() < f * 0.07) width = ARR + 0.3 + R() * 0.25; // a loose agent
      }
      face.push(left + x, top + y, angle, width);
    }

    eyes = strokes(
      (x, W, H) => {
        x.beginPath();
        EYES.forEach(([ex, ey]) => {
          x.moveTo((ex + RX) * W, ey * H);
          x.ellipse(ex * W, ey * H, RX * W, RY * H, 0, 0, Math.PI * 2);
        });
        x.clip();
        x.drawImage(im, 0, 0, W, H);
      },
      w,
      h,
      left,
      top,
      {
        ss: 4,
        inv: 1,
        ang: -0.12,
        sep: 1.5,
        seg: 1.6,
        maxw: 1.35,
        minw: 0.15,
        gam: 1.35,
        lo: 0.16,
        hi: 0.9,
        min: 0.05,
        bend: 3,
        blur: 3,
      },
    );
  };
  draw();

  /* every agent starts on a grid across the canvas */
  const muster = (plate, posts) => {
    const n = posts.length / 4;
    const gap = Math.sqrt((plate.W * plate.H) / n);
    const cols = Math.ceil(plate.W / gap);
    plate.grow(n, (i) => [
      ((i % cols) + 0.5) * gap,
      (((i / cols) | 0) + 0.5) * gap,
      -0.5,
      ARR + 0.34,
    ]);
    plate.dirty = 1;
  };
  muster(P, face);
  muster(E, eyes);

  const fall = (from) => {
    const delay = (x, y) =>
      R() * 0.18 + Math.hypot(x - from[0], y - from[1]) / 1100;
    P.order(face, { delay });
    E.order(eyes, { delay });
  };

  let fallen = false;
  c.addEventListener("click", (e) => {
    const [x, y] = at(e, c);
    P.blast(x, y, 150);
    E.blast(x, y, 150);
    fall([x, y]);
    chime(e);
  });

  return {
    tick(dt) {
      if (c.clientWidth !== P.W || c.clientHeight !== P.H) {
        P.fit();
        E.fit();
        draw();
        P.order(face, { now: 1 });
        E.order(eyes, { now: 1 });
        fallen = true;
        P.dirty = E.dirty = 1;
      }
      if (!fallen && c.getBoundingClientRect().top < innerHeight * 0.6) {
        fallen = true;
        fall([P.W / 2, P.H * 0.4]);
      }
      P.tick(dt);
      E.tick(dt);
    },
  };
};
