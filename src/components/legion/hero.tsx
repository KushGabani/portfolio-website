import Button from "./button";
import { links } from "./links";
import s from "./hero.module.css";
import { SLIDES } from "@/legion/slides";

export default function Hero() {
  const [first] = SLIDES;
  return (
    <header className={s.hero} data-scene="hero" data-host data-slab="under">
      <canvas
        className={s.canvas}
        aria-label={`Thousands of small agents forming ${first.alt}`}
        role="img"
      ></canvas>
      <nav className={s.nav} data-words>
        <a className={s.me} href="#top">
          Kush Gabani
        </a>
        <div className={s.links}>
          <a href="#work">Work</a>
          <a href={links.resume} target="_blank" rel="noreferrer">
            Résumé
          </a>
          <a href={links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a
            className={s.call}
            href={links.call}
            target="_blank"
            rel="noreferrer"
          >
            Book a call
          </a>
        </div>
      </nav>
      <div className={s.say} data-words>
        <h1>
          <span>{first.lines[0]}</span> <span>{first.lines[1]}</span>{" "}
          <span>{first.lines[2]}</span>
        </h1>
        <p>
          I&apos;m Kush Gabani. I build and ship agentic systems that let
          everyone increase their throughput by commanding a fleet of agents.
          Agents do the work. The decisions, and the know-how, stay with you.
        </p>
        <div className={s.actions}>
          <Button href="#work" tone="solid">
            See the work
          </Button>
          <Button href={links.call} tone="line">
            Book a call
          </Button>
        </div>
      </div>
      <div className={s.field} data-field></div>
      <div className={s.orders} data-words>
        <form>
          <label className={s.srOnly} htmlFor="lg-order">
            Give the agents a word to spell
          </label>
          <input
            id="lg-order"
            type="text"
            maxLength={18}
            placeholder="Type a word"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </div>
      <button className={s.next} type="button" data-next>
        Show the next figure
      </button>
    </header>
  );
}
