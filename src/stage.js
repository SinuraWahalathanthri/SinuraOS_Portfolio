import { projects } from "./content";

/**
 * One mutable object shared by the scroll handler and the 3D scene.
 * `focus` runs 0 (hero) → 1, 2, 3 (one project each) → 4 (ring gone).
 * `finale` runs 0 → 1 as the contact section arrives.
 */
export const stage = { focus: 0, finale: 0, spin: 0, velocity: 0, dragging: false, visible: true };

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const SKIES = [["#8dbdf5", "#ffdcc2"], ...projects.map((p) => p.sky), ["#ffc861", "#ffc861"]];
const NIGHT = ["#171443", "#070a22"];

const clamp = (v) => Math.min(1, Math.max(0, v));
export const ease = (t) => t * t * (3 - 2 * t);
// oklch keeps the in-between skies colourful; plain RGB turns yellow-to-blue grey.
const mix = (a, b, t) => `color-mix(in oklch, ${a}, ${b} ${(t * 100).toFixed(1)}%)`;

let lastY = 0;

export function readScroll() {
  const vh = innerHeight;
  const root = document.documentElement;
  let focus = 0;
  document.querySelectorAll("[data-project]").forEach((el) => {
    // Arrives as the article scrolls in, holds while its text is pinned.
    const box = el.getBoundingClientRect();
    focus += ease(clamp((vh - box.top) / vh));
    // Fade the words out as they unpin, before they cross the next card.
    el.style.setProperty("--copy", clamp((box.bottom - vh * 0.6) / (vh * 0.35)).toFixed(3));
  });
  const exit = document.querySelector("[data-exit]")?.getBoundingClientRect();
  if (exit) focus += ease(clamp((vh - exit.top) / exit.height));
  const end = document.querySelector("[data-finale]")?.getBoundingClientRect();
  stage.focus = focus;
  stage.finale = end ? clamp((vh - end.top) / Math.min(vh, end.height)) : 0;
  stage.visible = focus < 3.999 || stage.finale > 0;

  const i = Math.min(3, Math.floor(focus));
  // Night starts as the About section's closing colour, so no seam shows between them.
  const [top, bottom] = stage.finale > 0 ? [NIGHT[0], mix(...NIGHT, stage.finale ** 3)] : [0, 1].map((k) => mix(SKIES[i][k], SKIES[i + 1][k], focus - i));
  root.style.setProperty("--sky-top", top);
  root.style.setProperty("--sky-bottom", bottom);
  // Tuck the nav away while reading down, bring it back on the way up.
  if (Math.abs(scrollY - lastY) > 4) {
    root.dataset.nav = scrollY > lastY && scrollY > vh * 0.3 ? "hidden" : "shown";
    lastY = scrollY;
  }
  // The fixed nav switches to light ink once the dusk section slides under it.
  const dusk = document.querySelector("[data-dusk]");
  root.dataset.night = String(dusk ? dusk.getBoundingClientRect().top < 40 : false);
}
