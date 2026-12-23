import { $$, D, ROMAN } from "./engine";
import { hero } from "./scenes/hero";
import { factory } from "./scenes/factory";
import { keyflow } from "./scenes/keyflow";
import { alter } from "./scenes/alter";
import { augury } from "./scenes/augury";
import { manners, lyre } from "./scenes/manners-lyre";
import { emblems } from "./scenes/emblems";
import { hands } from "./scenes/hands";
import { portrait } from "./scenes/portrait";
import { swarm } from "./scenes/ground";
import { trail } from "./scenes/trail";
import { scrolling } from "./scroll";

/* keyed by the data-scene attribute on each section */
const SCENES = {
  hero,
  factory,
  keyflow,
  alter,
  augury,
  manners,
  lyre,
  emblems,
  hands,
  portrait,
  swarm,
  trail,
};
/* it only drifts, so every other frame will do */
const GROUND = ["swarm", "trail"];

/* One clock for every scene. Only what is on screen gets built and drawn. */
export function start() {
  let stopped = false;
  let frame = 0;
  let io;
  let scroll;

  const run = () => {
    if (stopped) return;
    const live = $$("[data-scene]").map((el) => ({
      el,
      seen: false,
      view: null,
      asked: false,
      owed: 0,
      ground: GROUND.includes(el.dataset.scene),
    }));
    io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const s = live.find((q) => q.el === entry.target);
          s.seen = entry.isIntersecting;
          if (!s.seen || s.asked) return;
          s.asked = true;
          SCENES[s.el.dataset.scene](s.el).then(
            (view) => (s.view = view),
            (error) => console.error(`scene ${s.el.dataset.scene}`, error),
          );
        }),
      { rootMargin: "80px" },
    );
    live.forEach((s) => io.observe(s.el));

    scroll = scrolling();
    let last = performance.now();
    let time = 0;
    let turn = 0;
    const loop = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      time += dt;
      turn++;
      scroll.tick(dt);
      const up = live.filter((s) => s.seen && s.view);
      up.filter((s) => s.ground).forEach((s, i) => {
        s.owed += dt;
        if ((i + turn) % 2) return;
        s.view.tick(Math.min(0.1, s.owed), time);
        s.owed = 0;
      });
      const on = up.filter((s) => !s.ground);
      on.forEach((s, i) => {
        s.owed += dt;
        // a crowded view takes turns
        if (on.length > 3 && (i + turn) % Math.ceil(on.length / 3)) return;
        s.view.tick(Math.min(0.1, s.owed), time);
        s.owed = 0;
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
  };

  // the hero writes words in the display face, so give it a moment to arrive
  Promise.race([
    D.fonts.load(`100px ${ROMAN}`, "Agents"),
    new Promise((done) => setTimeout(done, 1500)),
  ])
    .catch(() => {})
    .then(run);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    io?.disconnect();
    scroll?.stop();
  };
}
