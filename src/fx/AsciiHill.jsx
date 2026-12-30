import { useEffect, useRef, useState } from "react";
import Arcade from "./Arcade";
import { fit, print } from "./ascii";
import { autopilot, newGame, readBest, step } from "./drive";
import { view } from "./drive-view";
import { calm, clamp, damp, whileVisible } from "./env";
import { hash, SHADES, sky } from "./sky";

const GRASS = "',;/|\\\"`";
const HELLO = "HELLO, WORLD";

// An old computer on a hill at night, all in text. It switches on when you arrive
// and plays Night Drive to itself; press it to take the wheel.
export default function AsciiHill() {
  const canvas = useRef(null);
  const button = useRef(null);
  const arcade = useRef(null);
  const [on, setOn] = useState(false);
  const power = useRef(0);
  const wanted = useRef(false);
  const redraw = useRef(null);
  useEffect(() => {
    wanted.current = on;
    redraw.current?.();
  }, [on]);

  useEffect(() => {
    const el = canvas.current;
    const still = calm();
    let grid;
    let since = 0;
    let [demo, best] = [newGame(0, "run", 40), readBest()];
    const invite = matchMedia("(pointer: coarse)").matches ? "TAP TO PLAY" : "CLICK TO PLAY";
    if (still) for (let i = 0; i < 200; i++) { if (demo.phase === "over") demo = newGame(0, "run", 40); step(demo, 0.016, autopilot(demo)); }
    const pointer = { x: -999, y: -999 };
    const build = () => { grid = fit(el, clamp(el.clientWidth / 120, 8.5, 13)); redraw.current?.(); };
    const draw = (dt, t) => {
      if (!grid) return;
      power.current = still ? Number(wanted.current) : damp(power.current, Number(wanted.current), wanted.current ? 2.2 : 6, dt);
      if (power.current < 0.02) since = t;
      const p = power.current;
      const { cols, rows, cw, ch } = grid;
      const mid = cols / 2;
      const top = (x) => rows * 0.8 - rows * 0.16 * Math.exp(-(((x - mid) / (cols * 0.34)) ** 2));
      // Computer, measured in cells. Characters are about twice as tall as wide.
      const tall = Math.round(clamp(rows * 0.5, 13, 24));
      const wide = Math.round((tall * 0.86 * ch) / cw);
      const [left, foot] = [Math.round(mid - wide / 2), Math.round(top(mid)) + 1];
      const head = foot - tall;
      const [sl, sr, st, sb] = [left + Math.round(wide * 0.08), left + Math.round(wide * 0.92), head + Math.round(tall * 0.08), head + Math.round(tall * 0.7)];
      const [sw, sh] = [sr - sl, sb - st];
      const age = t - since;
      const typed = age < 1.6 ? 0 : Math.floor((age - 1.6) * 14);
      const playing = age > 3.4;
      const stars = sky(t, cols, rows);

      print(grid, SHADES, (x, y) => {
        if (x >= left && x <= left + wide && y >= head && y <= foot) {
          const corner = (x === left || x === left + wide) && (y === head || y === foot);
          if (corner) return null;
          if (x > sl && x < sr && y > st && y < sb) {
            if (p < 0.03) return x - sl + (y - st) * 2 < 9 && x - sl > 2 ? ["/", 1] : [".", 0];
            const v = (y - (st + sb) / 2) / (sh / 2);
            if (Math.abs(v) > Math.max(0.09, clamp((p - 0.25) * 1.9))) return null;
            if (p < 0.4) return ["=", 4];
            if (age < 1.6) { // test card
              const bar = Math.floor(((x - sl) / sw) * 7);
              return ["@#%*+=-"[bar], [4, 3, 4, 2, 3, 1, 2][bar]];
            }
            if (playing) return null; // the game is drawn here, below
            const row = Math.round((st + sb) / 2);
            const from = Math.round((sl + sr) / 2 - HELLO.length / 2);
            if (y === row && x >= from && x < from + HELLO.length) return x - from < typed ? [HELLO[x - from], 4] : x - from === typed ? ["█", 4] : [" ", 0];
            return hash(x, y + Math.floor(t * 9)) > 0.93 ? [":", 1] : (y + Math.floor(t * 5)) % 5 ? [" ", 0] : [".", 0];
          }
          const rim = x === sl || x === sr || y === st || y === sb;
          if (rim && x >= sl && x <= sr && y >= st && y <= sb) return ["#", 1];
          const slot = head + Math.round(tall * 0.84);
          if (y === slot && x > left + wide * 0.55 && x < left + wide * 0.86) return ["=", 0];
          if (y === slot && x > left + wide * 0.13 && x < left + wide * 0.2) return ["o", p > 0.3 ? 4 : 1];
          const edge = x === left || x === left + wide ? "|" : y === head ? "_" : y === foot ? "=" : null;
          const lit = (x - left) / wide < 0.12 || y === head + 1 ? 3 : 2;
          return edge ? [edge, 3] : [":", lit];
        }
        const ground = top(x);
        const blade = hash(x, 3) * 1.7 + Math.sin(t * 1.3 + x * 0.16) * 0.5;
        // Light from the screen, and from the pointer, falls on whatever is near.
        const glow = p * clamp(1 - Math.hypot((x - mid) * cw, (y - foot) * ch) / (wide * cw * 1.15));
        const touch = clamp(1 - Math.hypot(x * cw - pointer.x, y * ch - pointer.y) / 130);
        if (y > ground - blade) {
          const depth = (y - ground) / (rows - ground);
          const sway = Math.floor(hash(x, y) * 8 + Math.sin(t * 1.3 + x * 0.16 + y * 0.3) * 1.2 + 8) % 8;
          return [GRASS[sway], clamp(Math.round(1.6 - depth * 1.8 + hash(x + 9, y) * 1.2 + glow * 2.4 + touch * 2), 0, 4)];
        }
        return stars(x, y, touch);
      });
      if (!playing || p < 0.6) return;

      // The game plays itself on the screen until someone takes over.
      if (demo.phase === "over") { demo = newGame(0, "run", 40); best = readBest(); }
      if (!still) step(demo, dt, autopilot(demo));
      const { g } = grid;
      const [bx, by, bw, bh] = [(sl + 1) * cw, (st + 1) * ch, (sw - 1) * cw, (sh - 1) * ch];
      g.save();
      g.translate(bx, by);
      view(demo, g, bw, bh, t, { calm: still });
      g.fillStyle = "rgb(0 0 0 / 0.2)"; // the lines of an old screen
      for (let y = 0; y < bh; y += 3) g.fillRect(0, y, bw, 1);
      g.restore();
      const say = (text, row, shade) => { g.fillStyle = SHADES[shade]; g.fillText(text, bx + (bw - text.length * cw) / 2, by + row * ch); };
      if (still || t % 1.4 < 1) say(invite, sh * 0.13, 4);
      if (best) say(`BEST ${best}`, sh * 0.13 + 1.3, 3);
    };
    // Without motion there is no loop: draw one finished frame per change.
    if (still) redraw.current = () => draw(0, wanted.current ? 7.6 : 4);
    const size = new ResizeObserver(build);
    size.observe(el);
    const quit = whileVisible(el, still ? () => {} : draw, { fps: 24 });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.55 });
    io.observe(el);
    const move = (e) => {
      const box = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top });
    };
    const holder = el.closest("footer");
    holder.addEventListener("pointermove", move);
    return () => {
      quit();
      size.disconnect();
      io.disconnect();
      holder.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div className="hill">
      <canvas ref={canvas} role="img" aria-label="An old computer on a grassy hill under the stars, drawn in text characters." />
      <button ref={button} type="button" onClick={() => arcade.current.open(button.current.getBoundingClientRect())}><span className="sr">Play Night Drive, a driving game</span></button>
      <Arcade ref={arcade} />
    </div>
  );
}
