import { useEffect, useRef } from "react";
import { fit, print } from "../fx/ascii";
import { calm, clamp, whileVisible } from "../fx/env";
import { blade, grass, hash, SHADES, sky } from "../fx/sky";

// A star drawn in pixels: a middle, and arms that fade outwards. size 0 is a single pixel.
const star = (g, x, y, p, size, glow) => {
  for (let i = size; i >= 0; i--) {
    g.fillStyle = SHADES[clamp(Math.round(glow - (size ? (i / size) * 2.4 : 0)), 0, 4)];
    for (const [a, b] of i ? [[i, 0], [-i, 0], [0, i], [0, -i]] : [[0, 0]]) g.fillRect(x + a * p, y + b * p, p, p);
  }
};

// The front of the business card, alive: pixel stars and the footer's hill, with the logo above it.
export default function Night() {
  const canvas = useRef(null);
  const logo = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const still = calm();
    const pointer = { x: -999, y: -999 };
    let [grid, stars, mark] = [null, [], null];
    const draw = (dt, t) => {
      if (!grid) return;
      const { g, cols, rows, cw, ch, width, height } = grid;
      const top = (x) => rows * 0.9 - rows * 0.17 * Math.exp(-(((x - cols / 2) / (cols * 0.36)) ** 2));
      const shooting = sky(t, cols, rows);
      print(grid, SHADES, (x, y) => {
        const touch = clamp(1 - Math.hypot(x * cw - pointer.x, y * ch - pointer.y) / 130);
        const ground = top(x);
        if (y <= ground - blade(x, t)) {
          const hit = shooting(x, y);
          return hit && "*-".includes(hit[0]) ? hit : null; // the stars themselves are pixels, below
        }
        const glow = clamp(1 - Math.hypot(x * cw - mark.x, (y * ch - mark.foot) * 1.1) / mark.reach);
        return grass(x, y, t, (y - ground) / (rows - ground), glow * 2.8 + touch * 2);
      });
      const p = Math.max(2, Math.round(width / 210));
      for (const s of stars) {
        const [x, y] = [s.x * width, s.y * height];
        if (y > top(x / cw) * ch - 2.6 * ch || (Math.abs(x - mark.x) < mark.half && Math.abs(y - mark.y) < mark.half)) continue;
        const touch = clamp(1 - Math.hypot(x - pointer.x, y - pointer.y) / 130);
        star(g, Math.round(x), Math.round(y), p, s.size, s.glow + (still ? 0 : Math.sin(t * s.pace + s.x * 90) * 0.9) + touch * 2);
      }
    };
    const size = new ResizeObserver(() => {
      grid = fit(el, clamp(el.clientWidth / 40, 9, 14));
      const [a, b] = [el.getBoundingClientRect(), logo.current.getBoundingClientRect()];
      mark = { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, half: b.width * 0.9, foot: b.bottom - a.top + b.height * 0.7, reach: b.width * 1.9 };
      // One star in most squares of a loose net, so they never clump.
      const gap = clamp(el.clientWidth / 9, 44, 64);
      const [across, down] = [Math.round(el.clientWidth / gap), Math.round(el.clientHeight / gap)];
      stars = Array.from({ length: across * down }, (_, i) => {
        const pick = hash(i, 7);
        return { x: ((i % across) + 0.12 + hash(i, 1) * 0.76) / across, y: (Math.floor(i / across) + 0.12 + hash(i, 2) * 0.76) / down, size: pick > 0.93 ? 3 : pick > 0.66 ? 1 : 0, glow: pick > 0.93 ? 4 : 1.4 + hash(i, 4) * 2.2, pace: 0.7 + hash(i, 5) * 1.5, skip: hash(i, 6) > 0.8 };
      }).filter((s) => !s.skip);
      if (still) draw(0, 4);
    });
    size.observe(el);
    const quit = still ? () => {} : whileVisible(el, draw, { fps: 24 });
    const move = (e) => {
      const box = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top });
    };
    const leave = () => Object.assign(pointer, { x: -999, y: -999 });
    const holder = el.parentElement;
    if (!still) {
      holder.addEventListener("pointermove", move);
      holder.addEventListener("pointerleave", leave);
    }
    return () => {
      quit();
      size.disconnect();
      holder.removeEventListener("pointermove", move);
      holder.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="night">
      <canvas ref={canvas} aria-hidden="true" />
      <svg ref={logo} viewBox="14 14 72 72" role="img" aria-label="Sinura’s logo">
        <path d="M86 14H42L14 42V58H39L55 42H37L49 30H70Z" /><path d="M14 86H58L86 58V42H61L45 58H63L51 70H30Z" />
      </svg>
    </div>
  );
}
