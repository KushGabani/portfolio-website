import s from "./worklayer.module.css";

export default function Worklayer() {
  return (
    <section className={s.root} id="work">
      <div className={s.intro}>
        <h2>Worklayer</h2>
        <div>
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
      </div>
      <div className={s.stage} data-scene="factory">
        <canvas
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
