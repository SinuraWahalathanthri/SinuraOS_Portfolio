import { RESUME } from "../content";
import Logo from "../fx/Logo";

export default function Nav() {
  return (
    <header className="nav">
      <a className="nav-name" href="#top"><Logo />Sinura</a>
      <nav aria-label="Main">
        <a href="#work">Projects</a>
        <a href="#awards">Awards</a>
        <a href="#photos">Photos</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        <a className="nav-resume" href={RESUME} target="_blank" rel="noreferrer">Résumé</a>
      </nav>
    </header>
  );
}
