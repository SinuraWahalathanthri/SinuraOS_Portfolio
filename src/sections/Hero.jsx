import { useRef } from "react";
import { stage } from "../stage";

export default function Hero() {
  const lastX = useRef(0);
  const start = (e) => {
    if (e.target.closest("a")) return;
    stage.dragging = true;
    stage.velocity = 0;
    lastX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!stage.dragging) return;
    const step = (e.clientX - lastX.current) * 0.0045;
    lastX.current = e.clientX;
    stage.spin += step;
    stage.velocity = step;
  };
  const stop = () => { stage.dragging = false; };

  return (
    <section
      className="hero"
      id="top"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <p className="flat-name" aria-hidden="true">Sinura</p>
      <div className="hero-copy">
        <h1><span className="sr">Sinura Wahalathanthri. </span>I design and build apps that win hackathons.</h1>
        <div className="hero-side">
          <p>Software engineering undergraduate in Sri Lanka, founder of Ceylon Xzora, and a NASA Space Apps global finalist.</p>
          <a className="button" href="#work">See the projects</a>
        </div>
      </div>
    </section>
  );
}
