import { Swarm } from "./ground";
import s from "./earlier.module.css";

const campaigns = [
  {
    title: "Kryptonite",
    line: "Peer-to-peer ETH exchange, in React and Solidity",
    href: "https://github.com/KushGabani/Kryptonite",
    emblem: "crystal",
  },
  {
    title: "Project Ether",
    line: "Neural networks that look for disease in images, audio and drawings",
    href: "https://github.com/KushGabani/Project-Ether",
    emblem: "eye",
  },
  {
    title: "Biobit",
    line: "Computer vision for leaves",
    href: "https://github.com/KushGabani/BioBit",
    emblem: "leaf",
  },
  {
    title: "The Simpsons",
    line: "Neural networks that automate cartoon characters",
    href: "https://github.com/KushGabani/cartoon-character-automation",
    emblem: "ring",
  },
  {
    title: "Snake",
    line: "The game, in p5.js",
    href: "https://github.com/KushGabani/Snake-Game-p5.js",
    emblem: "snake",
  },
  {
    title: "Flappy Bird",
    line: "Also the game, also in p5.js",
    href: "https://github.com/KushGabani/Flappy-Bird-p5.js",
    emblem: "column",
  },
  {
    title: "Digit classifier",
    line: "Reads handwritten numbers",
    href: "https://github.com/KushGabani/Numeric-Digit-Classifier",
    emblem: "digit",
  },
];
export default function Earlier() {
  return (
    <section className={s.root} data-scene="emblems" data-rule>
      <div className={s.list}>
        <h2>Archive</h2>
        <ul>
          {campaigns.map((c, i) => (
            <li key={c.title}>
              <a
                href={c.href}
                target="_blank"
                rel="noreferrer"
                data-emblem={c.emblem}
                data-on={i === 0 ? "" : undefined}
              >
                <b>{c.title}</b>
                <span>{c.line}</span>
              </a>
            </li>
          ))}
        </ul>
        <a
          className={s.all}
          href="https://github.com/KushGabani?tab=repositories"
          target="_blank"
          rel="noreferrer"
        >
          All repositories on GitHub
        </a>
      </div>
      <div className={s.emblem} data-host data-slab="drift">
        <canvas aria-hidden="true"></canvas>
      </div>
      <Swarm
        to="stone"
        from="top"
        className={s.leaving}
        front="0.04 0.06 0.2 0.42 0.5 0.36"
        phone="0.02 0.06 0.2 0.3 0.22"
        depth={170}
      />
    </section>
  );
}
