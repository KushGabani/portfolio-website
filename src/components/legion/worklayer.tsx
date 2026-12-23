import { Swarm } from "./ground";
import s from "./worklayer.module.css";

export default function Worklayer() {
  return (
    <section className={s.root} id="work">
      <Swarm
        to="plum"
        className={s.arrival}
        front="0.62 0.63 0.76 0.92 0.95 0.93"
        phone="0.72 0.7 0.84 0.92"
        depth={170}
      />
      <div className={s.stage} data-scene="factory">
        <div className={s.words}>
          <h2>
            <span data-ink>Worklayer</span>
          </h2>
          <h3>Outwork everyone without burning out.</h3>
          <p>
            Worklayer is a factory for outcomes. You make the decisions. It does
            the work, and shows you how.
          </p>
          <p>Co-founder and CTO, March 2026 to now.</p>
          <a
            href="https://www.myworklayer.com"
            target="_blank"
            rel="noreferrer"
          >
            Visit Worklayer
          </a>
        </div>
        <canvas
          data-lead="560"
          role="img"
          aria-label="An engraved machine: three geared wheels drive a workbench where rough stone is squared, rounded and fluted, then stacked by a hoist into a column."
        ></canvas>
        <button type="button" data-turn>
          Turn the wheel
        </button>
      </div>
    </section>
  );
}
