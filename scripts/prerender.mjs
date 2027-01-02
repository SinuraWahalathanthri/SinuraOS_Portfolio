// Runs after "vite build": writes each page's text into its HTML, so search engines and
// link previews can read it without running any JavaScript. Also writes the sitemap and
// the contact file for the business card.
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const dist = new URL("../dist/", import.meta.url);
const server = await createServer({ appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
const write = async (name, slots) => {
  let page = await readFile(new URL(name, dist), "utf8");
  for (const [slot, text] of slots) {
    if (page.split(slot).length !== 2) throw new Error(`${name} should contain ${slot} once`);
    page = page.replace(slot, () => text);
  }
  await writeFile(new URL(name, dist), page);
};
const root = (html) => ['<div id="root"></div>', `<div id="root">${html}</div>`];
try {
  const { home, card } = await server.ssrLoadModule("/src/server.jsx");
  const { jsonLd, sitemap } = await server.ssrLoadModule("/src/seo.js");
  const { vcard } = await server.ssrLoadModule("/src/card/vcard.js");
  const photo = await readFile(new URL("../src/card/photo.jpg", import.meta.url), "base64");
  await write("index.html", [root(home()), ["<!--json-ld-->", `<script type="application/ld+json">${jsonLd}</script>`]]);
  await write("card/index.html", [root(card())]);
  await writeFile(new URL("sitemap.xml", dist), sitemap(new Date().toISOString().slice(0, 10)));
  await writeFile(new URL("sinura.vcf", dist), vcard(photo));
} finally {
  await server.close();
}
