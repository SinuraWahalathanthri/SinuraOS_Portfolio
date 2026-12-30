import { EMAIL, RESUME, socials } from "../content";

export default function Contact() {
  return (
    <section className="contact" id="contact" data-finale aria-labelledby="contact-title">
      <h2 id="contact-title">Got an idea, a bug to squash, or a hackathon to win?</h2>
      <div className="contact-foot">
        <a className="email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <ul>
          {socials.map((s) => (
            <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer">{s.name}</a></li>
          ))}
          <li><a href={RESUME} target="_blank" rel="noreferrer">Résumé</a></li>
        </ul>
      </div>
    </section>
  );
}
