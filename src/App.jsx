import { useEffect, useLayoutEffect } from "react";
import Lenis from "lenis";
import Nav from "./sections/Nav";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import Awards from "./sections/Awards";
import Photos from "./sections/Photos";
import About from "./sections/About";
import Contact from "./sections/Contact";

export default function App() {
  // Everything is in its starting place, so the page can be shown (see .js in index.css).
  useLayoutEffect(() => { document.documentElement.classList.remove("js"); }, []);

  useEffect(() => {
    // The sections have just grown, so a link to one of them is followed again. Reloading keeps your place.
    const how = performance.getEntriesByType("navigation")[0]?.type;
    if (location.hash && how === "navigate") document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.14, anchors: true, autoRaf: true });
    return () => lenis.destroy();
  }, []);

  return (
    <>
      <a className="skip" href="#work">Skip to projects</a>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Awards />
        <Photos />
        <About />
      </main>
      <Contact />
    </>
  );
}
