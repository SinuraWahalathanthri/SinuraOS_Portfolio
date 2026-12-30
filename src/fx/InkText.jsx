import { createElement, useEffect, useId, useRef } from "react";
import { calm } from "./env";

// Words start as wet blots and dry into letters: a blur that is pulled back to
// nothing while a hard alpha threshold keeps every edge crisp.
export default function InkText({ as = "h2", children, ...rest }) {
  const text = useRef(null);
  const blur = useRef(null);
  const id = `ink${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => {
    if (calm()) return;
    const el = text.current;
    let raf;
    el.style.opacity = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const from = Math.min(22, parseFloat(getComputedStyle(el).fontSize) * 0.24);
      const start = performance.now();
      el.style.filter = `url(#${id})`;
      el.style.opacity = "";
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1100);
        blur.current?.setAttribute("stdDeviation", `${(from * (1 - t) ** 3).toFixed(2)} ${(from * 0.5 * (1 - t) ** 3).toFixed(2)}`);
        if (t < 1) raf = requestAnimationFrame(tick);
        else el.style.filter = "";
      };
      raf = requestAnimationFrame(tick);
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.style.filter = el.style.opacity = "";
    };
  }, [id]);

  return (
    <>
      <svg className="sr" aria-hidden="true" width="0" height="0">
        <filter id={id} x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur ref={blur} stdDeviation="20 10" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -5" />
        </filter>
      </svg>
      {createElement(as, { ...rest, ref: text }, children)}
    </>
  );
}
