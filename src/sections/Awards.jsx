import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { awards } from "../content";
import { reducedMotion } from "../stage";

gsap.registerPlugin(ScrollTrigger);

export default function Awards() {
  const root = useRef(null);

  // Each award tips up from flat, like a card being stood on a shelf.
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".award").forEach((el) => {
        gsap.from(el.firstElementChild, {
          rotateX: -72,
          y: 70,
          transformOrigin: "50% 100%",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 100%", end: "top 68%", scrub: 0.4 },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="awards solid" id="awards" ref={root} aria-labelledby="awards-title">
      <div className="wrap">
        <h2 id="awards-title">Two championships, one global final</h2>
        <ol>
          {awards.map((a) => (
            <li className="award" key={a.where}>
              <div className="award-card">
                <p className="award-when">{a.when}</p>
                <div>
                  <h3>{a.title}</h3>
                  <p className="award-where">{a.where}</p>
                </div>
                <div>
                  <p>{a.text}</p>
                  {a.href && (
                    <a href={a.href} target="_blank" rel="noreferrer">
                      Read the post<span className="sr"> about {a.where}</span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
