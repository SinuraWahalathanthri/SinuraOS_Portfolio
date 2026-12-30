import { useEffect, useRef } from "react";
import { fit, print } from "./ascii";
import { calm, clamp, damp, whileVisible } from "./env";

const RAMP = " .:-=+*o#%@";
const SHADES = ["#4d4d55", "#7d7d86", "#b4b4bb", "#f0f0ee"];

// The photo written in characters. Pointing at it opens a hole onto the real one;
// on touch screens it opens by itself once it is in the middle of the screen.
export default function AsciiPortrait({ src, alt }) {
  const canvas = useRef(null);
  const image = useRef(null);

  useEffect(() => {
    if (calm()) return;
    const [el, img] = [canvas.current, image.current];
    const holder = el.parentElement;
    let [grid, lum] = [null, null];
    const lens = { x: 0.5, y: 0.4, r: 0, to: 0 };
    const build = () => {
      if (!img.naturalWidth || !el.clientWidth) return;
      grid = fit(el, clamp(el.clientWidth / 62, 5.5, 9), 1);
      const c = document.createElement("canvas");
      [c.width, c.height] = [grid.cols, grid.rows];
      const g = c.getContext("2d", { willReadFrequently: true });
      const [iw, ih, box] = [img.naturalWidth, img.naturalHeight, el.clientWidth / el.clientHeight];
      const w = Math.min(iw, ih * box);
      const h = Math.min(ih, iw / box);
      g.drawImage(img, (iw - w) / 2, (ih - h) / 2, w, h, 0, 0, grid.cols, grid.rows);
      const { data } = g.getImageData(0, 0, grid.cols, grid.rows);
      const { cols, rows } = grid;
      const light = Float32Array.from({ length: cols * rows }, (_, i) => (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255);
      // Skin, shirt and hair are warm or dark; the wall behind is pale green and stays empty.
      const body = light.map((l, i) => ((data[i * 4] - data[i * 4 + 2] > 14 && data[i * 4] >= data[i * 4 + 1] - 2) || l < 0.37 ? 1 : 0));
      // Lift each cell against its neighbours, so eyes, lips and folds stay readable.
      lum = light.map((l, i) => {
        if (!body[i]) return 0;
        let [sum, n] = [0, 0];
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -6; dx <= 6; dx++) {
            const [x, y] = [(i % cols) + dx, Math.floor(i / cols) + dy];
            if (x < 0 || y < 0 || x >= cols || y >= rows || !body[y * cols + x]) continue;
            sum += light[y * cols + x];
            n++;
          }
        }
        return clamp(0.1 + clamp((l - 0.1) / 0.75) ** 1.5 * 0.72 + (l - sum / n) * 1.5, 0.1, 1);
      });
      holder.dataset.ready = "";
    };
    const quit = whileVisible(el, (dt, t) => {
      if (!grid) return;
      lens.r = damp(lens.r, lens.to, lens.to ? 3.2 : 5, dt);
      const reach = lens.r * Math.hypot(grid.width, grid.height) * 0.62;
      const [lx, ly] = [lens.x * grid.width, lens.y * grid.height];
      print(grid, SHADES, (x, y) => {
        const d = Math.hypot(x * grid.cw - lx, y * grid.ch - ly) + Math.sin(x * 0.7 + y * 1.3 + t * 2) * 7;
        if (reach > 4 && d < reach) return null;
        const v = lum[y * grid.cols + x];
        const edge = reach > 4 ? clamp(1 - (d - reach) / 46) : 0;
        const k = clamp(v + edge * 0.5 + (Math.sin(x * 3.1 + y * 5.7 + t * 1.4) > 0.985 ? 0.25 : 0));
        return [RAMP[Math.floor(k * (RAMP.length - 1))], Math.min(3, Math.floor(k * 4))];
      });
      // The photo itself is masked to the same hole.
      holder.style.setProperty("--hole", `${reach > 4 ? reach : 0}px`);
      holder.style.setProperty("--hx", `${lx}px`);
      holder.style.setProperty("--hy", `${ly}px`);
    }, { fps: 30 });
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const box = el.getBoundingClientRect();
      Object.assign(lens, { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height, to: 0.42 });
    };
    const leave = () => { lens.to = 0; };
    const touch = matchMedia("(hover: none)").matches;
    const io = new IntersectionObserver(([e]) => { if (touch) lens.to = e.isIntersecting ? 1.4 : 0; }, { rootMargin: "-38% 0px -38% 0px" });
    io.observe(el);
    const size = new ResizeObserver(build);
    size.observe(el);
    img.addEventListener("load", build);
    holder.addEventListener("pointermove", move);
    holder.addEventListener("pointerleave", leave);
    return () => {
      quit();
      io.disconnect();
      size.disconnect();
      img.removeEventListener("load", build);
      holder.removeEventListener("pointermove", move);
      holder.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="ascii-portrait">
      <img ref={image} src={src} alt={alt} width="640" height="800" loading="lazy" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
