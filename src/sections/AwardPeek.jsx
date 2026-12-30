import { useEffect, useRef, useState } from "react";
import { fit, print } from "../fx/ascii";
import { calm, clamp, damp } from "../fx/env";
import { INKS, RAMP, sampler } from "../fx/scenes";

const GAP = 12;
const TOP = 80; // room for the menu

/**
 * The picture that comes up beside an award under the pointer, or one whose link has
 * keyboard focus. It sits above or below that row, so it never covers the words in it.
 * Decoration only: every photo is in the gallery too, with its description.
 */
export default function AwardPeek({ list, awards }) {
  const card = useRef(null);
  const canvas = useRef(null);
  const [ready, setReady] = useState(false); // nothing loads until someone points at the list

  useEffect(() => {
    const [el, ol, still] = [card.current, list.current, calm()];
    const read = sampler();
    let [row, index, raf, last, pointer] = [null, -1, 0, 0, 0];
    let [x, y, lean] = [0, 0, 0];
    let grid;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const box = row.getBoundingClientRect();
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const toX = clamp((still ? box.left + box.width / 2 : pointer) - w / 2, GAP, Math.max(GAP, document.documentElement.clientWidth - w - GAP));
      const toY = box.top - h - GAP > TOP ? box.top - h - GAP : box.bottom + GAP;
      const fresh = !el.hasAttribute("data-on");
      const was = x;
      x = fresh || still ? toX : damp(x, toX, 11, dt);
      y = fresh || still ? toY : damp(y, toY, 13, dt);
      lean = still || fresh ? 0 : damp(lean, clamp((x - was) / Math.max(dt, 0.001) / 140, -7, 7), 9, dt);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${lean}deg)`;
      el.setAttribute("data-on", "");

      const { scene } = awards[index];
      if (!scene) return;
      grid ??= fit(canvas.current, 4.6, 1);
      const value = read(grid, scene, still ? 3.2 : now / 1000);
      print(grid, INKS, (cx, cy) => {
        const v = value(cy * grid.cols + cx);
        return v < 0.05 ? null : [RAMP[Math.max(1, Math.round(v * (RAMP.length - 1)))], Math.min(3, Math.floor(v * 4))];
      });
    };
    const show = (li) => {
      if (li === row) return;
      row?.removeAttribute("data-on");
      row = li;
      ol.toggleAttribute("data-peek", Boolean(li));
      if (!li) {
        cancelAnimationFrame(raf);
        raf = 0;
        el.removeAttribute("data-on");
        return;
      }
      setReady(true);
      li.setAttribute("data-on", "");
      index = [...ol.children].indexOf(li);
      [...el.children].forEach((n) => n.toggleAttribute("data-on", n.dataset.for.split(" ").includes(String(index))));
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    const over = (e) => { if (e.pointerType !== "touch") { pointer = e.clientX; show(e.target.closest("li")); } };
    const move = (e) => { pointer = e.clientX; };
    const leave = () => show(null);
    const focus = (e) => {
      if (!e.target.matches(":focus-visible")) return;
      const box = e.target.getBoundingClientRect();
      pointer = box.left + box.width / 2;
      show(e.target.closest("li"));
    };
    const resize = () => { grid = null; };
    const events = { pointerover: over, pointermove: move, pointerleave: leave, focusin: focus, focusout: leave };
    Object.entries(events).forEach(([name, f]) => ol.addEventListener(name, f));
    addEventListener("resize", resize);
    return () => {
      show(null);
      Object.entries(events).forEach(([name, f]) => ol.removeEventListener(name, f));
      removeEventListener("resize", resize);
    };
  }, [list, awards]);

  const drawn = awards.flatMap((a, i) => (a.scene ? [i] : [])).join(" ");
  return (
    <div className="peek" ref={card} aria-hidden="true">
      {awards.map((a, i) => a.photo && <img key={a.where} data-for={i} src={ready ? a.photo : undefined} style={{ objectPosition: a.at }} alt="" />)}
      <canvas data-for={drawn} ref={canvas} />
    </div>
  );
}
