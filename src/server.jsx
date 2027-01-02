import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

// The page as plain HTML, written into index.html by scripts/prerender.mjs.
// React puts a preload in front for every picture; they would only hold up the script.
export const html = () => renderToString(<StrictMode><App /></StrictMode>).replace(/^(<link rel="preload"[^>]*>)+/, "");
