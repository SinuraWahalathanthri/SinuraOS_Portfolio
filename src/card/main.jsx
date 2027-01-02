import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/inter/opsz.css";
import "../index.css";
import "./card.css";
import Card from "./Card.jsx";

const root = document.getElementById("root");
const app = <StrictMode><Card /></StrictMode>;
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
