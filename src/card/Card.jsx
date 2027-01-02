import { AGE, education, EMAIL, INSTAGRAM, NAME, PHONE, projects, socials } from "../content";
import Night from "./Night";

const handle = (href) => href.replace(/\/$/, "").split("/").pop();
const linkedin = socials.find((s) => s.name === "LinkedIn"); // first for the people who get a card
const others = socials.filter((s) => s !== linkedin);
const links = [
  { name: "Phone", href: `tel:${PHONE.replaceAll(" ", "")}`, text: PHONE },
  { name: "Email", href: `mailto:${EMAIL}`, text: EMAIL },
  ...[linkedin, ...others, { name: "Instagram", href: INSTAGRAM }].map((s) => ({ ...s, text: handle(s.href) })),
  { name: "Website", href: "/", text: "sinura.dev" },
];

// Where the QR code on the business card leads: the front of the card, then the back.
export default function Card() {
  return (
    <main className="bizcard">
      <Night />
      <div className="card-back">
        <h1>{NAME}</h1>
        <p className="card-role">Entrepreneur, UI &amp; UX Designer, Developer</p>
        <p className="card-study">BSc (Hons) Software Engineering Undergraduate<br />{education.school}, UK</p>
        <p className="card-study">NASA&nbsp;Space&nbsp;Apps&nbsp;Global&nbsp;Finalist&nbsp;| NBQSA&nbsp;Award&nbsp;Winner&nbsp;| 6+&nbsp;Hackathon&nbsp;Wins</p>
        <a className="card-save" href="/sinura.vcf">Save my contact</a>
        <ul className="card-links">
          {links.map((l) => (
            <li key={l.name}>
              <a href={l.href} {...(l.href.startsWith("https") && { target: "_blank", rel: "noreferrer" })}><span>{l.name}</span><span>{l.text}</span></a>
            </li>
          ))}
        </ul>
        <h2>About me</h2>
        <p className="card-lead">I’m {AGE}, and I design and build apps from first sketch to deployment.</p>
        <dl>
          <div><dt>Studying</dt><dd>{education.degree}, {education.school}, {education.partner}</dd></div>
          <div><dt>Leading</dt><dd>Ceylon Xzora, a university technology team. Global finalists at NASA Space Apps 2025.</dd></div>
          <div><dt>Making</dt><dd>{projects.slice(0, 3).map((p, i) => <span key={p.id}>{i > 0 && ", "}<a href={p.href} target="_blank" rel="noreferrer">{p.name}</a></span>)}</dd></div>
          <div><dt>Speaking</dt><dd>English and Sinhala</dd></div>
        </dl>
        <a className="link card-more" href="/">See all my work</a>
      </div>
    </main>
  );
}
