import { AGE } from "../content";
import AsciiPortrait from "../fx/AsciiPortrait";
import InkText from "../fx/InkText";
import Experience from "./Experience";
import Skills from "./Skills";

export default function About() {
  return (
    <section className="section wrap" id="about" aria-labelledby="about-title">
      <InkText id="about-title">About</InkText>
      <div className="about-track">
        <div className="about">
          <AsciiPortrait src="/media/portrait-close.webp" alt="Sinura Wahalathanthri speaking into a microphone during a pitch." />
          <div className="about-side">
            <p className="lead">I’m Sinura Wahalathanthri. I’m {AGE}, and in the final year of my software engineering degree. I lead Ceylon Xzora, a university technology team, and look after our product architecture, development and interface design.</p>
            <p>Outside of apps, I’m researching drone delivery pods for high-rise homes and a privacy-preserving, chip-based ID and transit system.</p>
            <Experience />
          </div>
        </div>
      </div>
      <Skills />
    </section>
  );
}
