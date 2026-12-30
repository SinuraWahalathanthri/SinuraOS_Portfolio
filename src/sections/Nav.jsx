import { RESUME } from "../content";

export default function Nav() {
  return (
    <header className="nav">
      <a className="nav-name" href="#top">Sinura <span className="surname">Wahalathanthri</span></a>
      <nav aria-label="Main">
        <a href="#work">Projects</a>
        <a href="#awards">Awards</a>
        <a href="#about">About</a>
        <a href={RESUME} target="_blank" rel="noreferrer">Résumé</a>
        <a className="nav-cta" href="#contact">Contact</a>
      </nav>
    </header>
  );
}
