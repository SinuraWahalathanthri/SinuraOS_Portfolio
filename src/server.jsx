import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import Card from "./card/Card.jsx";

// The pages as plain HTML, written into the built files by scripts/prerender.mjs.
// React puts a preload in front for every picture; they would only hold up the script.
const html = (page) => renderToString(<StrictMode>{page}</StrictMode>).replace(/^(<link rel="preload"[^>]*>)+/, "");
export const home = () => html(<App />);
export const card = () => html(<Card />);
