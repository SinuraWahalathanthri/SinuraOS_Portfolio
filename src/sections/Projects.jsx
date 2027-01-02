import { useEffect, useRef } from "react";
import { moreWork, projects } from "../content";
import { calm } from "../fx/env";
import { inkPicture } from "../fx/ink";
import InkText from "../fx/InkText";

const seeds = [[0.05, 0.1], [0.9, 0.15], [0.1, 0.9], [0.5, 0.05]];

function Picture({ project, index }) {
  const frame = useRef(null);
  const img = useRef(null);
  const out = useRef(null);
  useEffect(() => {
    if (calm()) return;
    const el = frame.current;
    try {
      const stop = inkPicture(el, img.current, out.current, { anchor: project.anchor ?? 0.5, seed: seeds[index % seeds.length] });
      if (!stop) return;
      el.dataset.ink = "";
      return () => { stop(); delete el.dataset.ink; };
    } catch (error) {
      console.error(error); // the plain picture stays
    }
  }, [project, index]);
  return (
    <a className="frame" ref={frame} href={project.href} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
      <img ref={img} src={project.image} alt={`${project.name} by Sinura Wahalathanthri`} style={{ objectPosition: `${(project.anchor ?? 0.5) * 100}% 0` }} />
      <canvas ref={out} />
    </a>
  );
}

export default function Projects() {
  return (
    <section className="section wrap work" aria-labelledby="work-title">
      <div className="projects">
        {projects.map((p, i) => (
          <article className="project" key={p.id} id={p.id}>
            <Picture project={p} index={i} />
            <div className="project-copy">
              <div>
                <InkText as="h3">{p.name}</InkText>
                <p className="project-result">{p.result}</p>
              </div>
              <div>
                <p>{p.text}</p>
                <p className="small">{p.stack}</p>
                <a className="link" href={p.href} target="_blank" rel="noreferrer">
                  {p.link}{p.link === "View code" && <span className="sr"> for {p.name}</span>}
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
      <h3 className="also">Also built</h3>
      <ul className="rows">
        {moreWork.map((w) => (
          <li key={w.name}>
            <strong>{w.name}</strong>
            <span>{w.text}</span>
            <span>{w.stack}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
