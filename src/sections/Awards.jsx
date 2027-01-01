import { useRef } from "react";
import { awards } from "../content";
import InkText from "../fx/InkText";
import AwardPeek from "./AwardPeek";
import Timeline from "./Timeline";

export default function Awards() {
  const list = useRef(null);
  return (
    <section className="section" id="awards" aria-labelledby="awards-title">
      <div className="wrap"><InkText id="awards-title">Two championships, <span>one global final</span></InkText></div>
      <Timeline />
      <div className="awards-box">
        <ol className="awards wrap" ref={list}>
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
        <AwardPeek list={list} awards={awards} />
      </div>
    </section>
  );
}
