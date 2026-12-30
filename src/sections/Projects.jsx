import { moreWork, projects } from "../content";

export default function Projects() {
  return (
    <>
      <div id="work">
        {projects.map((p) => (
          <article className="project" key={p.id} data-project aria-labelledby={p.id}>
            <div className="project-pin">
              <div className="project-copy">
                <h2 id={p.id}>{p.name}</h2>
                <p className="project-result">{p.result}</p>
                <p>{p.text}</p>
                <p className="project-stack">{p.stack.join(", ")}</p>
                <a className="button" href={p.href} target="_blank" rel="noreferrer">
                  View code<span className="sr"> for {p.name} on GitHub</span>
                </a>
              </div>
              <img className="project-flat" src={p.image} alt={p.alt} loading="lazy" style={{ aspectRatio: p.ratio }} />
            </div>
          </article>
        ))}
        <div className="exit" data-exit />
      </div>
      <section className="more solid" aria-labelledby="more">
        <div className="wrap">
          <h2 id="more">Also built</h2>
          <ul className="rows">
            {moreWork.map((w) => (
              <li key={w.name}>
                <h3>{w.name}</h3>
                <p>{w.text}</p>
                <p className="quiet">{w.stack}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
