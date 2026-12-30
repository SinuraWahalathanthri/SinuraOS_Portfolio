import { useEffect, useRef } from "react";
import { photos } from "../content";
import { reducedMotion } from "../stage";

export default function Photos() {
  const root = useRef(null);
  const track = useRef(null);

  // On wide screens the strip is pinned and travels sideways with the scroll,
  // each photo turning as if on the inside of a drum. Elsewhere it swipes.
  useEffect(() => {
    if (reducedMotion()) return;
    const wide = matchMedia("(min-width: 800px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const [section, strip] = [root.current, track.current];
      if (!wide.matches) {
        section.style.height = "";
        strip.style.transform = "";
        for (const el of strip.children) el.style.transform = "";
        return;
      }
      const travel = strip.scrollWidth - innerWidth;
      section.style.height = `${travel + innerHeight}px`;
      const box = section.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) return;
      const x = Math.min(travel, Math.max(0, -box.top));
      strip.style.transform = `translate3d(${-x}px,0,0)`;
      for (const el of strip.children) {
        const off = (el.offsetLeft + el.offsetWidth / 2 - x) / innerWidth - 0.5;
        el.style.transform = `perspective(1400px) rotateY(${off * -34}deg) translateZ(${Math.abs(off) * 90}px)`;
      }
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section className="photos solid" ref={root} aria-label="Photos from events">
      <div className="photos-pin">
        <ul ref={track}>
          {photos.map((p) => (
            <li key={p.src} style={{ "--ratio": p.ratio }}>
              <img src={p.src} alt="" loading="lazy" draggable="false" />
              <p>{p.caption}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
