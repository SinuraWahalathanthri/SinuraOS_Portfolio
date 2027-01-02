import { awards, education, photos, socials } from "./content";

// What search engines read. sinura.dev redirects to www, so www is the address to give them.
export const SITE = "https://www.sinura.dev/";
const NAME = "Sinura Wahalathanthri";
const abs = (path) => new URL(path, SITE).href;
const person = `${SITE}#sinura`;
const website = `${SITE}#website`;
const portrait = { "@type": "ImageObject", url: abs("/media/sinura.webp"), width: 1000, height: 1000, caption: NAME };

const graph = [
  { "@type": "WebSite", "@id": website, url: SITE, name: NAME, alternateName: ["Sinura", "sinura.dev"], inLanguage: "en", publisher: { "@id": person } },
  { "@type": "ProfilePage", "@id": `${SITE}#page`, url: SITE, name: NAME, isPartOf: { "@id": website }, mainEntity: { "@id": person } },
  {
    "@type": "Person",
    "@id": person,
    name: NAME,
    givenName: "Sinura",
    familyName: "Wahalathanthri",
    alternateName: ["Sinura_SW", "sinuraw", "sinura.codes"],
    url: SITE,
    image: portrait,
    jobTitle: "Software engineer",
    description: "Software engineering undergraduate in Sri Lanka, founder of Ceylon Xzora and maker of SiNotch, Mobile POS and Strafe Master.",
    affiliation: [
      { "@type": "CollegeOrUniversity", name: education.school },
      { "@type": "EducationalOrganization", name: "Java Institute for Advanced Technology" },
      { "@type": "Organization", name: "Ceylon Xzora" },
    ],
    award: awards.filter((a) => a.title !== "In the press").map((a) => `${a.title}, ${a.where}`),
    knowsAbout: ["Software engineering", "React", "React Native", "TypeScript", "Java", "Python", "UI design"],
    sameAs: [...socials.map((s) => s.href), "https://www.instagram.com/sinura.codes/"],
  },
];

// "<" is escaped so that no text can close the script element.
export const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");

const pictures = [...new Set(["/media/sinura.webp", "/media/portrait-close.webp", ...photos.map((p) => p.src)])];

export const sitemap = (day) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${day}</lastmod>
${pictures.map((p) => `    <image:image><image:loc>${abs(p)}</image:loc></image:image>`).join("\n")}
  </url>
</urlset>
`;
