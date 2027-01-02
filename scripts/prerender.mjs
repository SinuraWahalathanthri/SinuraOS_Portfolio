// Runs after "vite build": writes the page's text into dist/index.html, so search engines
// and link previews can read it without running any JavaScript. Also writes the sitemap.
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const file = new URL("../dist/index.html", import.meta.url);
const server = await createServer({ appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
try {
  const { html } = await server.ssrLoadModule("/src/server.jsx");
  const { jsonLd, sitemap } = await server.ssrLoadModule("/src/seo.js");
  const fill = (page, slot, text) => {
    if (page.split(slot).length !== 2) throw new Error(`index.html should contain ${slot} once`);
    return page.replace(slot, () => text);
  };
  let page = await readFile(file, "utf8");
  page = fill(page, '<div id="root"></div>', `<div id="root">${html()}</div>`);
  page = fill(page, "<!--json-ld-->", `<script type="application/ld+json">${jsonLd}</script>`);
  await writeFile(file, page);
  await writeFile(new URL("sitemap.xml", file), sitemap(new Date().toISOString().slice(0, 10)));
} finally {
  await server.close();
}
