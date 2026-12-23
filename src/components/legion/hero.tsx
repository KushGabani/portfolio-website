import Button from "./button";
import { links } from "./links";
import s from "./hero.module.css";

export default function Hero() {
  return (
    <header className={s.hero} data-scene="hero" data-host>
      <canvas
        className={s.canvas}
        data-src="/legion/colossus-hand.png"
        aria-label="Thousands of small agents forming the hand of the Colossus of Constantine"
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
          <span>You decide.</span> <span>The fleet</span> <span>delivers.</span>
        </h1>
        <p>
          I&apos;m Kush Gabani. I build tools that let one person run a fleet of
          agents and get real outcomes. The agents do the work. The decisions,
          and the know-how, stay with you.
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
            Give the agents a word or an order
          </label>
          <input
            id="lg-order"
            type="text"
            maxLength={18}
            placeholder="Type a word or an order"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
        <div className={s.chips}>
          <button type="button" data-order="Hand" aria-pressed="true">
            Hand
          </button>
          <button type="button" data-order="Testudo" aria-pressed="false">
            Testudo
          </button>
          <button type="button" data-order="Wedge" aria-pressed="false">
            Wedge
          </button>
          <button type="button" data-order="Ring" aria-pressed="false">
            Ring
          </button>
          <button type="button" data-order="Scatter" aria-pressed="false">
            Scatter
          </button>
        </div>
        <p className={s.read} data-readout></p>
      </div>
    </header>
  );
}
