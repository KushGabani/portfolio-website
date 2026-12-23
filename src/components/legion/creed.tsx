import { Swarm } from "./ground";
import s from "./creed.module.css";

export default function Creed() {
  return (
    <section className={s.creed}>
      <Swarm
        to="stone"
        className={s.arrival}
        front="0.5 0.5 0.66 0.86 0.9 0.85"
        phone="0.88 0.85 0.9 0.96"
        depth={130}
      />
      <figure className={s.me} data-scene="portrait" data-host>
        <canvas
          role="img"
          aria-label="Kush Gabani, drawn by thousands of small agents"
        />
        <canvas data-eyes aria-hidden="true" />
      </figure>
      <h2 data-ink="lines">
        Rome moved with small units, clear orders and formations that held. Good
        software still does.
      </h2>
      <p>
        I&apos;ve been building since 2020: a music bot for Discord, neural
        networks that repaint pictures, an operating system for a textile
        factory, a few hackathon projects. These days most of what I make is
        worked by agents as well as people, and I care about how it feels to
        both.
      </p>
    </section>
  );
}
