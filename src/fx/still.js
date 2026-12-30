/** Keeps the page behind an open dialog where it is. Call `mark` just before opening it. */
export function holdPage(el) {
  let at = 0;
  // Pinching to zoom still works.
  const stay = (e) => { if (!e.ctrlKey && !(e.touches?.length > 1)) e.preventDefault(); };
  // Browsers may not let every event of a fast scroll be cancelled, so also hold the place.
  const hold = () => { if (el.open && Math.abs(scrollY - at) > 1) scrollTo({ top: at, behavior: "instant" }); };
  addEventListener("scroll", hold);
  el.addEventListener("wheel", stay, { passive: false });
  el.addEventListener("touchmove", stay, { passive: false });
  return {
    mark() { at = scrollY; },
    stop() {
      removeEventListener("scroll", hold);
      el.removeEventListener("wheel", stay);
      el.removeEventListener("touchmove", stay);
    },
  };
}
