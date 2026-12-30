import { useEffect, useRef, useState } from "react";
import { roles } from "../content";
import { fit, print } from "../fx/ascii";
import { calm, clamp, whileVisible } from "../fx/env";
import { scenes } from "../fx/scenes";
import { hash } from "../fx/sky";

// Keep in step with the same query in index.css.
const LARGE = "(min-width: 1000px) and (min-height: 700px)";
const RAMP = " .:-=+*o#%@";
const SHADES = ["#4d4d55", "#7d7d86", "#b4b4bb", "#f5f5f2"];
const START = Math.min(...roles.map((r) => r.from));
const now = new Date();
const NOW = now.getFullYear() + now.getMonth() / 12;
const along = (year) => `${((year - START) / (NOW - START)) * 100}%`;

export default function Experience() {
  const canvas = useRef(null);
  const root = useRef(null);
  const show = useRef(0);
  const redraw = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => { show.current = active; redraw.current?.(); }, [active]);

  // Scrolling through the tall track around the pinned part steps through the roles.
  // On large screens the whole of About is pinned, otherwise only this block is.
  useEffect(() => {
    const el = root.current;
    const large = matchMedia(LARGE);
    let raf = 0;
    const measure = () => {
      raf = 0;
      const pin = large.matches ? el.closest(".about") : el;
      const track = pin.parentElement;
      const room = track.offsetHeight - pin.offsetHeight;
      const p = (pin.getBoundingClientRect().top - track.getBoundingClientRect().top) / Math.max(1, room);
      setActive(Math.min(roles.length - 1, Math.floor(clamp(p) * roles.length)));
    };
    const ask = () => { raf ||= requestAnimationFrame(measure); };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const still = calm();
    const small = document.createElement("canvas");
    const g = small.getContext("2d", { willReadFrequently: true });
    let grid;
    const read = (role, t) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, grid.cols, grid.rows);
      // The field is square on screen, though text cells are taller than wide.
      const side = Math.min(grid.width, grid.height);
      g.setTransform(side / 100 / grid.cw, 0, 0, side / 100 / grid.ch, (grid.width - side) / 2 / grid.cw, (grid.height - side) / 2 / grid.ch);
      scenes[roles[role].scene](g, t);
      const { data } = g.getImageData(0, 0, grid.cols, grid.rows);
      return (i) => (data[i * 4] / 255) * (data[i * 4 + 3] / 255);
    };
    let [from, to, mix] = [0, 0, 1];
    const draw = (dt, t) => {
      if (!grid) return;
      if (show.current !== to && mix > 0.6) [from, to, mix] = [to, show.current, still ? 1 : 0];
      mix = Math.min(1, mix + dt / 0.75);
      const next = read(to, t);
      const last = mix < 1 ? read(from, t) : null;
      print(grid, SHADES, (x, y) => {
        const i = y * grid.cols + x;
        // Cells change over one by one, each passing through a stray character.
        const turn = clamp((mix * 1.25 - hash(x, y)) * 5);
        const v = turn >= 1 || !last ? next(i) : turn <= 0 ? last(i) : Math.max(next(i), last(i)) * 0.7;
        if (v < 0.05) return null;
        const k = turn > 0 && turn < 1 ? Math.floor(hash(x + Math.floor(t * 20), y) * 10) + 1 : Math.max(1, Math.round(v * (RAMP.length - 1)));
        return [RAMP[k], Math.min(3, Math.floor(v * 4))];
      });
    };
    if (still) redraw.current = () => draw(0, 3.2);
    const size = new ResizeObserver(() => {
      grid = fit(el, clamp(Math.min(el.clientWidth, el.clientHeight) / 56, 4.5, 9), 1);
      [small.width, small.height] = [grid.cols, grid.rows];
      redraw.current?.();
    });
    size.observe(el);
    const quit = still ? () => {} : whileVisible(el, draw, { fps: 30 });
    return () => { quit(); size.disconnect(); redraw.current = null; };
  }, []);

  const role = roles[active];
  return (
    <div className="experience-track">
      <div className="experience" ref={root}>
        <canvas ref={canvas} aria-hidden="true" />
        <ol>
          {roles.map((r, i) => (
            <li key={r.what} data-at={i === active ? "now" : i < active ? "past" : "next"}>
              <p className="role-when">{r.when}</p>
              <h3>{r.what}</h3>
              <p className="role-where">{r.where}</p>
              <p className="role-text">{r.text}</p>
            </li>
          ))}
        </ol>
        <div className="span" aria-hidden="true">
          <i style={{ left: along(role.from), right: `calc(100% - ${along(role.to ?? NOW)})` }} />
          <span>{START}</span><span>Now</span>
        </div>
      </div>
    </div>
  );
}
