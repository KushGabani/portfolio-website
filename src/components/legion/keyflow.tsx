import { Swarm } from "./ground";
import s from "./keyflow.module.css";

export default function Keyflow() {
  return (
    <section className={s.root} data-scene="keyflow">
      <Swarm
        to="stone"
        className={s.arrival}
        front="0.97 0.92 0.82 0.74 0.76 0.87"
        phone="0.95 0.88 0.76 0.8"
        depth={130}
      />
      <div className={s.stage}>
        <div className={s.words}>
          <h2>
            <span data-ink>Keyflow</span>
          </h2>
          <h3>Draw the work once. Let it run.</h3>
          <p>
            A builder for agent workflows. You connect blocks into a flow, and
            it can stop to ask a person before it goes on. I was co-founder and
            CTO, October 2023 to February 2026.
          </p>
          <a href="https://www.keyflow.space" target="_blank" rel="noreferrer">
            Visit Keyflow
          </a>
        </div>
        <canvas
          role="img"
          aria-label="A workflow drawn as a canal: water runs from Read mail to Sort, splits into Bug report and Feedback report, waits behind a closed lock gate, then runs on to Send."
        ></canvas>
        <button type="button" data-approve>
          Approve
        </button>
      </div>
    </section>
  );
}
