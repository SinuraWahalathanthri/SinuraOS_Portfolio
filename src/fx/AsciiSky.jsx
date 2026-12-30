import { useEffect, useRef } from "react";
import { fit, print } from "./ascii";
import { calm, clamp, whileVisible } from "./env";
import { SHADES, sky } from "./sky";

// The footer's night sky, without the hill. Stars brighten around the pointer.
export default function AsciiSky() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const still = calm();
    const holder = el.parentElement;
    const pointer = { x: -999, y: -999 };
    let grid;
    const draw = (dt, t) => {
      if (!grid) return;
      const stars = sky(t, grid.cols, grid.rows);
      print(grid, SHADES, (x, y) => stars(x, y, clamp(1 - Math.hypot(x * grid.cw - pointer.x, y * grid.ch - pointer.y) / 150)));
    };
    const size = new ResizeObserver(() => {
      grid = fit(el, clamp(el.clientWidth / 120, 8.5, 13));
      if (still) draw(0, 4);
    });
    size.observe(el);
    const quit = still ? () => {} : whileVisible(el, draw, { fps: 24 });
    const move = (e) => {
      const box = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top });
    };
    if (!still) holder.addEventListener("pointermove", move);
    return () => {
      quit();
      size.disconnect();
      holder.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas className="sky" ref={canvas} aria-hidden="true" />;
}
