import { awards } from "../content";
import InkText from "../fx/InkText";
import Timeline from "./Timeline";

export default function Awards() {
  return (
    <section className="section" id="awards" aria-labelledby="awards-title">
      <div className="wrap"><InkText id="awards-title">Two championships, <span>one global final</span></InkText></div>
      <Timeline />
      <ol className="awards wrap">
        {awards.map((a) => (
          <li key={a.where}>
            <p className="award-when">{a.when}</p>
            <div>
              <h3>{a.title}</h3>
              <p className="award-where">{a.where}</p>
            </div>
            <div className="award-text">
              <p>{a.text}</p>
              {a.href && (
                <a className="link" href={a.href} target="_blank" rel="noreferrer">
                  {a.link}<span className="sr"> about {a.where}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
