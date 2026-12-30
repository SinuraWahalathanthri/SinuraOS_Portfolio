import { useEffect } from "react";
import Lenis from "lenis";
import Nav from "./sections/Nav";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import Awards from "./sections/Awards";
import Photos from "./sections/Photos";
import About from "./sections/About";
import Contact from "./sections/Contact";

export default function App() {
  useEffect(() => {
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
