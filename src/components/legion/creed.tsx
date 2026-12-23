import s from "./creed.module.css";

export default function Creed() {
  return (
    <section className={s.creed}>
      <div className={s.words}>
        <h2>
          Rome moved with small units, clear orders and formations that held.
          Good software still does.
        </h2>
        <p>
          I&apos;ve been building since 2020: a music bot for Discord, neural
          networks that repaint pictures, an operating system for a textile
          factory, a few hackathon projects. These days most of what I make is
          worked by agents as well as people, and I care about how it feels to
          both.
        </p>
      </div>
      <figure className={s.me} data-scene="portrait" data-host>
        <canvas
          role="img"
          aria-label="Kush Gabani, drawn by thousands of small agents"
        />
        <canvas data-eyes aria-hidden="true" />
      </figure>
    </section>
  );
}
