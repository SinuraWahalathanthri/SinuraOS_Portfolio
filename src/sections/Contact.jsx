import { EMAIL, projects, RESUME, socials } from "../content";
import AsciiHill from "../fx/AsciiHill";
import InkText from "../fx/InkText";

export default function Contact() {
  const [user, host] = EMAIL.split("@");
  return (
    <footer className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-top">
        <div>
          <InkText id="contact-title">Got an idea, a bug to squash, <span>or a hackathon to win?</span></InkText>
          <a className="email" href={`mailto:${EMAIL}`}>{user}<wbr />@{host}</a>
          <a className="resume" href={RESUME} download="Sinura-Wahalathanthri-Resume.pdf">
            <span>Download my résumé <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8.5M4 7l4 4 4-4M2.5 14h11" /></svg></span>
          </a>
        </div>
        <nav aria-label="Footer">
          <div>
            <h3>Work</h3>
            <ul>{projects.slice(0, 4).map((p) => <li key={p.id}><a href={`#${p.id}`}>{p.name}</a></li>)}</ul>
          </div>
          <div>
            <h3>Site</h3>
            <ul>
              <li><a href="#awards">Awards</a></li>
              <li><a href="#photos">Photos</a></li>
              <li><a href="#about">About</a></li>
              <li><a href={RESUME} target="_blank" rel="noreferrer">Résumé</a></li>
            </ul>
          </div>
          <div>
            <h3>Elsewhere</h3>
            <ul>{socials.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer">{s.name}</a></li>)}</ul>
          </div>
        </nav>
      </div>
      <AsciiHill />
    </footer>
  );
}
