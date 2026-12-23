import { Swarm } from "./ground";
import s from "./alter.module.css";

export default function Alter() {
  return (
    <section className={s.root} data-scene="alter">
      <div className={s.words}>
        <h2>
          <span data-ink>Alter</span>
        </h2>
        <h3>Know where every metre is.</h3>
        <p>
          An operating system for textile manufacturers. It follows each lot
          from raw cloth to finished stock, across every workshop it passes
          through. I was co-founder and CTO, May 2022 to September 2023.
        </p>
        <a
          href="https://www.alter-textile.com"
          target="_blank"
          rel="noreferrer"
        >
          Visit Alter
        </a>
      </div>
      <div className={s.stage}>
        <canvas
          role="img"
          aria-label="A ribbon of cloth that is also the production line: it comes off a roll, splits for embroidery and stonework, rejoins for thread cutting and ends as a folded stack."
        ></canvas>
        <button type="button" className={s.tag} data-stage="0">
          Inward <small>I-23</small>
        </button>
        <button type="button" className={s.tag} data-stage="1">
          Embroidery <small>J-11.1</small>
        </button>
        <button type="button" className={s.tag} data-stage="2">
          Stonework <small>J-11.2</small>
        </button>
        <button type="button" className={s.tag} data-stage="3">
          Thread cutting <small>J-12</small>
        </button>
        <button type="button" className={s.tag} data-stage="4">
          Outward <small>O-28</small>
        </button>
      </div>
      <p className={s.say} data-say aria-live="polite">
        Point at a tag to see what happens there.
      </p>
      <Swarm
        to="plum"
        className={s.arrival}
        front="0.93 0.88 0.68 0.54 0.74 0.95 0.98"
        depth={220}
      />
    </section>
  );
}
