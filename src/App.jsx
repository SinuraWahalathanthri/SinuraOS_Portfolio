import { Component, lazy, Suspense, useEffect, useState } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { readScroll, reducedMotion } from "./stage";
import Nav from "./sections/Nav";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import Awards from "./sections/Awards";
import Photos from "./sections/Photos";
import About from "./sections/About";
import Contact from "./sections/Contact";

const Scene = lazy(() => import("./scene/Scene"));

const hasWebGL = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

// If the 3D scene can't run, the page falls back to plain pictures and type.
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function App() {
  const [webgl, setWebgl] = useState(hasWebGL);

  useEffect(() => {
    document.documentElement.classList.toggle("flat", !webgl);
    // The flat layout is a different height, so scroll positions need re-measuring.
    ScrollTrigger.refresh();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, [webgl]);

  useEffect(() => {
    readScroll();
    addEventListener("scroll", readScroll, { passive: true });
    addEventListener("resize", readScroll);
    let lenis;
    let raf;
    if (!reducedMotion()) {
      lenis = new Lenis({ lerp: 0.12, anchors: true });
      const tick = (t) => {
        lenis.raf(t);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      removeEventListener("scroll", readScroll);
      removeEventListener("resize", readScroll);
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);

  return (
    <>
      <a className="skip" href="#work">Skip to projects</a>
      <div className="sky" aria-hidden="true" />
      {webgl && (
        <div className="stage" aria-hidden="true">
          <SceneBoundary onFail={() => setWebgl(false)}>
            <Suspense fallback={null}><Scene /></Suspense>
          </SceneBoundary>
        </div>
      )}
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Awards />
        <Photos />
        <About />
        <Contact />
      </main>
    </>
  );
}
