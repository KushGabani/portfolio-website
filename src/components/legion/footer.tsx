import Button from "./button";
import { links } from "./links";
import s from "./footer.module.css";

export default function Footer() {
  return (
    <footer className={s.root} data-scene="hands" data-host>
      <div
        className={s.hands}
        role="img"
        aria-label="Two hands reaching for each other, almost touching, after Michelangelo"
      >
        <canvas className={s.hand} data-src="/legion/hand-left.png" />
        <canvas className={s.hand} data-src="/legion/hand-right.png" />
        <canvas className={s.leader} />
      </div>
      <div className={s.call} data-call>
        <h2>Tell me what you&apos;re building.</h2>
        <div className={s.actions}>
          <Button href={links.call} tone="solid">
            Book 30 minutes
          </Button>
          <Button href={links.email} tone="line">
            Write to me
          </Button>
        </div>
      </div>
      <div className={s.colophon} data-colophon>
        <span>Kush Gabani</span>
        <span className={s.credits}>
          The hand at the top is from the Colossus of Constantine. The two here
          are after Michelangelo. The head is from the Met&apos;s open
          collection.
        </span>
        <nav>
          <a href={links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={links.resume} target="_blank" rel="noreferrer">
            Résumé
          </a>
        </nav>
      </div>
    </footer>
  );
}
