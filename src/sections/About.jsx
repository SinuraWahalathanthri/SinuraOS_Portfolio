import { roles } from "../content";
import SkillSphere from "./SkillSphere";

export default function About() {
  return (
    <section className="about solid" id="about" data-dusk aria-labelledby="about-title">
      <div className="wrap about-grid">
        <img className="portrait" src="/media/sinura.webp" alt="Sinura at a tech event, smiling in a blazer and blue shirt." loading="lazy" width="1000" height="1000" />
        <div className="about-copy">
          <h2 id="about-title">I like the whole job, from first sketch to deployment</h2>
          <p>I’m Sinura. I lead Ceylon Xzora, a university technology team, and look after our product architecture, development and interface design. I also mentor students aged 13 to 18 through Hack Club Sri Lanka.</p>
          <p>Outside of apps, I’m researching drone delivery pods for high-rise homes and a privacy-preserving, chip-based ID and transit system.</p>
          <ul className="roles">
            {roles.map((r) => (
              <li key={r.where}>
                <strong>{r.what}</strong>
                <span>{r.where}</span>
                <span className="quiet">{r.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap skills">
        <h2>What I work with</h2>
        <SkillSphere />
      </div>
    </section>
  );
}
