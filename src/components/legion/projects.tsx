import { Swarm } from "./ground";
import s from "./projects.module.css";

export default function Projects() {
  return (
    <div className={s.root}>
      <Swarm
        to="stone"
        className={s.arrival}
        front="0.97 0.94 0.84 0.7 0.62 0.66"
        phone="0.92 0.84 0.64 0.6"
        depth={140}
      />
      <div className={s.trail} data-scene="trail" aria-hidden="true" />
      <article
        className={`${s.card} ${s.lookout}`}
        data-scene="augury"
        data-slab="echelon"
      >
        <canvas
          role="img"
          aria-label="A flock of small arrows turning in the sky"
        ></canvas>
        <div className={s.copy}>
          <h2>LookOut</h2>
          <p>
            Roman augurs watched the birds before anyone made a move. LookOut
            watches a repo&apos;s releases and gives you the weather report.
          </p>
          <p>Made at a Cursor mini hackathon.</p>
          <a
            href="https://cursor-minihackathon-aug-26-two.vercel.app"
            target="_blank"
            rel="noreferrer"
          >
            Open LookOut
          </a>
        </div>
        <div className={s.omens}>
          <p
            data-word
            data-fair="The flock flies as one. A good day to ship."
            data-unsettled="The flock is split. Read the notes first."
            data-storm="The flock is broken. Stay home today."
            aria-live="polite"
          >
            The flock flies as one. A good day to ship.
          </p>
          <div className={s.choices}>
            <button type="button" data-omen="fair" aria-pressed="true">
              Fair
            </button>
            <button type="button" data-omen="unsettled" aria-pressed="false">
              Unsettled
            </button>
            <button type="button" data-omen="storm" aria-pressed="false">
              Storm
            </button>
          </div>
        </div>
      </article>
      <article
        className={`${s.card} ${s.flamingo}`}
        data-scene="manners"
        data-slab="echelon"
      >
        <div className={s.copy}>
          <h2>
            <a
              href="https://github.com/KushGabani/Flamingo"
              target="_blank"
              rel="noreferrer"
            >
              Flamingo
            </a>
          </h2>
          <p>
            Neural style transfer. Give it a photo and a painting, and it
            repaints one in the manner of the other.
          </p>
        </div>
        <div className={s.stage}>
          <canvas
            data-src="/legion/marble-head.png"
            role="img"
            aria-label="A marble head, redrawn by agents in the manner you choose"
          ></canvas>
        </div>
        <div className={s.choices}>
          <button type="button" data-manner="swell" aria-pressed="true">
            Engraving
          </button>
          <button type="button" data-manner="contour" aria-pressed="false">
            Contour
          </button>
          <button type="button" data-manner="mosaic" aria-pressed="false">
            Mosaic
          </button>
          <button type="button" data-manner="stipple" aria-pressed="false">
            Stipple
          </button>
        </div>
      </article>
      <article
        className={`${s.card} ${s.radiokey}`}
        data-scene="lyre"
        data-slab="echelon"
      >
        <div className={s.copy}>
          <h2>
            <a
              href="https://github.com/KushGabani/radiokey"
              target="_blank"
              rel="noreferrer"
            >
              Radiokey
            </a>
          </h2>
          <p>
            A music bot for Discord. I wrote it after Groovy and Rythm were shut
            down.
          </p>
        </div>
        <div className={s.stage}>
          <canvas
            role="img"
            aria-label="A lyre with seven strings you can pluck"
          ></canvas>
        </div>
        <div className={s.choices}>
          <button type="button" data-strum>
            Strum
          </button>
        </div>
      </article>
    </div>
  );
}
