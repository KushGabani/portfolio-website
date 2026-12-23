import s from "./ground.module.css";

type SwarmProps = {
  to: "stone" | "plum";
  className?: string;
  /* where the swarm has closed up, across the canvas; see scenes/ground.js */
  front: string;
  phone?: string;
  depth: number;
  from?: "top";
};

/* The ground arriving as a swarm, instead of an edge between two sections. */
export function Swarm({
  to,
  className = "",
  front,
  phone,
  depth,
  from,
}: SwarmProps) {
  return (
    <div
      className={`${s.swarm} ${className}`}
      data-scene="swarm"
      data-to={to}
      data-front={front}
      data-phone={phone}
      data-depth={depth}
      data-from={from}
      aria-hidden="true"
    >
      <canvas />
    </div>
  );
}
