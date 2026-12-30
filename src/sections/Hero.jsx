import { useLayoutEffect, useRef } from "react";
import { AGE, education, photos, projects } from "../content";
import AsciiSky from "../fx/AsciiSky";
import { clamp, smooth } from "../fx/env";
import Name from "../fx/Name";
import { shelf } from "../fx/shelf";

// From the far end of the shelf to the near one: photos between the projects.
const books = projects.toReversed().flatMap((project, i) => {
  const photo = photos[(projects.length - 1 - i) % photos.length];
  return [{ src: photo.src, label: photo.name, href: "#photos" }, { src: project.image, label: project.name, href: `#${project.id}`, project }];
});

// Slides a line across the screen, slowing down while it can be read.
const pass = (t) => { const v = t * 2 - 1; return 0.14 * v + 0.86 * v ** 3; };
const span = (p, a, b) => clamp((p - a) / (b - a));

export default function Hero() {
  const section = useRef(null);
  const pin = useRef(null);
  const canvas = useRef(null);
  const label = useRef(null);
  const intro = useRef(null);
  const index = useRef(null);
  const lines = useRef([]);
  const api = useRef(null);

  useLayoutEffect(() => {
    const el = section.current;
    const words = [...el.querySelectorAll(".name .word")];
    const moved = [...words, ...lines.current, intro.current, index.current];
    el.dataset.motion = ""; // pins the section, so everything is measured in place
    const cells = Object.fromEntries([...index.current.querySelectorAll("a")].map((a) => [a.hash, a.querySelector(".cell")]));
    const onFrame = (p, { w }) => {
      const out = span(p, 0.02, 0.2) ** 2;
      words.forEach((word, i) => { word.style.transform = `translate3d(${(i ? 1 : -1) * out * w}px, 0, 0)`; });
      intro.current.style.opacity = 1 - span(p, 0.02, 0.09);
      intro.current.style.visibility = p > 0.09 ? "hidden" : "";
      const t = pass(span(p, 0.17, 0.68));
      lines.current.forEach((line, i) => {
        line.style.transform = `translate3d(calc(-50% + ${(i ? -1 : 1) * t * (w + line.offsetWidth) * 0.52}px), 0, 0)`;
      });
      const shown = smooth(span(p, 0.76, 0.86));
      index.current.style.setProperty("--shown", shown);
      index.current.style.visibility = shown > 0.02 ? "visible" : "hidden";
    };
    const onHover = (i, x, y) => {
      label.current.toggleAttribute("data-on", i >= 0);
      if (i < 0) return;
      label.current.textContent = books[i].label;
      label.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 0.6rem))`;
    };
    try {
      api.current = shelf({
        section: el, pin: pin.current, canvas: canvas.current, onFrame, onHover,
        cards: books.map((b) => ({ src: b.src, cell: b.project && cells[b.href], order: b.project && projects.indexOf(b.project), anchor: b.project ? 0 : 0.5 })),
      });
    } catch (error) {
      console.error(error);
    }
    if (!api.current) delete el.dataset.motion; // the still page: name, intro, grid
    return () => {
      api.current?.stop();
      api.current = null;
      delete el.dataset.motion;
      moved.forEach((n) => n.removeAttribute("style"));
    };
  }, []);

  // Books are shortcuts; the same links sit in the grid and the menu for keyboards.
  const click = (e) => {
    if (e.target.closest("a")) return;
    const i = api.current?.hovered() ?? -1;
    if (i >= 0) document.querySelector(`.index a[href="${books[i].href}"], .nav a[href="${books[i].href}"]`).click();
  };

  return (
    <section className="hero" id="top" ref={section}>
      <div className="hero-pin" ref={pin} onClick={click}>
        <AsciiSky />
        <Name />
        <div className="hero-side" ref={intro}>
          <p><strong>{AGE}-year-old software engineer in Sri Lanka.</strong></p>
          <p>Final-year undergraduate at {education.school}, {education.partner}.</p>
          <a className="link" href="#work">See the projects</a>
        </div>
        <p className="hero-lines">
          <span ref={(n) => { lines.current[0] = n; }}>I like the whole job, </span>
          <span ref={(n) => { lines.current[1] = n; }}>from first sketch to deployment</span>
        </p>
        <div className="index" ref={index}>
          <h2 id="work-title">Projects</h2>
          {projects.map((p) => (
            <a key={p.id} href={`#${p.id}`}>
              <span className="cell"><img src={p.image} alt="" /></span>
              <strong>{p.name}</strong>
              <span className="index-result">{p.result}</span>
            </a>
          ))}
        </div>
        <canvas className="shelf" ref={canvas} aria-hidden="true" />
        <span className="tag shelf-label" ref={label} aria-hidden="true" />
      </div>
      <span className="marker" id="work" />
    </section>
  );
}
