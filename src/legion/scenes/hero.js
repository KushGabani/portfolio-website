import {
  ARR,
  GOLD,
  Plate,
  R,
  ROMAN,
  $,
  at,
  box,
  dart,
  load,
  chime,
  strokes,
} from "../engine";
import { SLIDES } from "../slides";

export const hero = async (el) => {
  const c = $("canvas", el);
  const P = new Plate(c);
  const field = $("[data-field]", el);
  const title = $("h1", el);
  const form = $("form", el);
  const inp = $("input", el);
  const nextButton = $("[data-next]", el);

  const small = P.W < 700;
  P.push = small ? 60 : 95;
  const B = () => box(field, c);

  const images = SLIDES.map((s) => load(s.src));
  const ready = [await images[0]];
  images.forEach((p, i) => p.then((im) => (ready[i] = im)));

  let b = B();
  let cache = [];
  let slide = 0;
  let typed = "";

  /* the strokes that make up one figure, fitted into the field */
  const figure = (i) => {
    if (cache[i]) return cache[i];
    const im = ready[i];
    const ratio = im.width / im.height;
    const { rooted } = SLIDES[i];
    /* all of them cover about the same area as the hand, whatever their shape */
    const hand = ready[0].width / ready[0].height;
    const most = Math.sqrt((1.35 * b.h * b.h * hand) / ratio);
    const h = rooted
      ? Math.min(b.h, b.w / ratio)
      : Math.min(b.h * 0.86, (b.w * 0.98) / ratio, most);
    const w = h * ratio;
    const x = b.x + (b.w - w) * (rooted && !small ? 0.62 : 0.5);
    const y = b.y + (b.h - h) * (rooted ? 1 : 0.62);
    return (cache[i] = strokes(
      im,
      w,
      h,
      x,
      y,
      small
        ? { sep: 2.35, seg: 3.5, maxw: 2.2, bend: 15, blur: 7 }
        : { sep: 3.1, seg: 4.5, maxw: 3, bend: 22 },
    ));
  };

  const first = figure(0);
  const N = first.length / 4;

  /* muster: every agent starts on a grid across the whole page */
  const gap = Math.sqrt((P.W * P.H) / N);
  const cols = Math.ceil(P.W / gap);
  P.grow(N, (i) => [
    ((i % cols) + 0.5) * gap,
    (((i / cols) | 0) + 0.5) * gap,
    -0.5,
    ARR + 0.34,
  ]);
  const cx = b.x + b.w * 0.6;
  const cy = b.y + b.h * 0.5;
  P.order(first, {
    delay: (x, y) => 0.15 + Math.hypot(x - cx, y - cy) / 3200 + R() * 0.15,
  });

  /* a typed word, sized to use about as many agents as there are */
  const word = (t) => {
    const w = b.w;
    const h = Math.min(b.h, w * 0.8);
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
    const fn = (x, W, H) => {
      x.font = `100px ${ROMAN}`;
      const widest = Math.max(...lines.map((l) => x.measureText(l).width));
      const size = Math.min(
        ((W * 0.97) / widest) * 100,
        H / lines.length / 1.02,
      );
      x.font = `${size}px ${ROMAN}`;
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      lines.forEach((l, i) => {
        const y =
          H / 2 + (i - (lines.length - 1) / 2) * size * 0.95 + size * 0.3;
        const g = x.createLinearGradient(
          0,
          y - size * 0.75,
          W * 0.2,
          y + size * 0.2,
        );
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
      });
      const m = s.length / 4;
      if (k === 2 || (m <= N && m > N * 0.8))
        return m > N ? s.slice(0, N * 4) : s;
      sep = Math.min(5, Math.max(1.5, sep * Math.sqrt(m / N) * 1.03));
    }
  };

  const send = (s, from) => {
    if (!s || !s.length) return;
    P.order(s, {
      from: () => [b.x + R() * b.w, P.H + 20, 0, 0],
      delay: (x, y) => R() * 0.14 + Math.hypot(x - from[0], y - from[1]) / 3600,
    });
    P.dirty = 1;
  };

  const headline = () => {
    const spans = title.querySelectorAll("span");
    title.setAttribute("data-swap", "");
    spans.forEach((span, i) => {
      span.textContent = SLIDES[slide].lines[i];
      span.style.animation = "none";
    });
    void title.offsetWidth; // restart the entrance
    spans.forEach((span) => (span.style.animation = ""));
    c.setAttribute(
      "aria-label",
      `Thousands of small agents forming ${SLIDES[slide].alt}`,
    );
  };

  const show = (from = [b.x + b.w / 2, b.y + b.h / 2]) => {
    b = B();
    send(typed ? word(typed) : figure(slide), from);
  };

  const next = (from, e) => {
    const n = (slide + 1) % SLIDES.length;
    if (!ready[n]) return; // still loading
    slide = n;
    typed = inp.value = "";
    headline();
    if (from) P.blast(from[0], from[1], small ? 150 : 260);
    show(from);
    chime(e);
  };

  /* a click on the open page turns to the next figure; a click on the words
     is left alone so they can be selected */
  let press = null;
  el.addEventListener("pointerdown", (e) => {
    press = { x: e.clientX, y: e.clientY, selecting: !!String(getSelection()) };
  });
  el.addEventListener("click", (e) => {
    if (e.target.closest("a,button,input,form,h1,p,nav")) return;
    if (!press || press.selecting) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) return;
    next(at(e, c), e);
  });
  nextButton.addEventListener("click", () => next());

  let timer;
  const write = () => {
    clearTimeout(timer);
    const t = inp.value.trim().slice(0, 18);
    if (t === typed) return;
    typed = t;
    show();
    chime();
  };
  inp.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(write, 380);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    write();
  });

  let lx = cx - b.w * 0.4;
  let ly = cy;
  let la = 0;
  return {
    tick(dt, t) {
      if (c.clientWidth !== P.W || c.clientHeight !== P.H) {
        P.fit();
        b = B();
        cache = [];
        P.order(typed ? word(typed) : figure(slide), { now: 1 });
        P.dirty = 1;
      }
      /* the gold one leads: it follows your pointer, or circles the work */
      const p = P.p;
      const tx = p.on ? p.x : b.x + b.w * 0.55 + Math.cos(t * 0.2) * b.w * 0.5;
      const ty = p.on ? p.y : b.y + b.h * 0.46 + Math.sin(t * 0.3) * b.h * 0.36;
      const dx = tx - lx;
      const dy = ty - ly;
      const k = Math.min(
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
    },
  };
};
