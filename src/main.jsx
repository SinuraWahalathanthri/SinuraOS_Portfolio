import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/inter/opsz.css";
import "./index.css";
import App from "./App.jsx";

const root = document.getElementById("root");
const app = <StrictMode><App /></StrictMode>;

// The built page arrives with its text already in it (scripts/prerender.mjs); the dev server's is empty.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
