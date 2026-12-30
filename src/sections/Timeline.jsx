import { useEffect, useRef, useState } from "react";
import { timeline } from "../content";
import { whileVisible } from "../fx/env";

const LAST = timeline.length - 1;
const START = Math.max(0, timeline.findIndex((t) => t.start));
const PACE = 0.32; // cards a second when the strip moves by itself
const TAP = 8; // px a pointer may wander and still count as a tap

const clamp = (v) => Math.min(LAST, Math.max(0, v));
// Where a throw would coast to: scroll-style exponential decay.
const project = (velocity, rate = 0.995) => ((velocity / 1000) * rate) / (1 - rate);
// Past either end the strip follows the finger less and less.
const rubber = (over) => (over * 1.1) / (2 + 0.55 * Math.abs(over));

export default function Timeline() {
  const root = useRef(null);
  const cards = useRef([]);
  const api = useRef(null);
  const [active, setActive] = useState(START);
  const [playing, setPlaying] = useState(true);
  const play = useRef(true);

  // Position and velocity are measured in cards, so a resize never loses the place.
  useEffect(() => {
    const el = root.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const s = { x: still.matches ? START : LAST, v: 0, target: START, response: 1.5, shown: START };
    let [raf, last, step, drag] = [0, 0, 1, null];
    let settle; // waits for sideways scrolling to stop

    const draw = () => {
      el.style.setProperty("--x", `${-s.x * step}px`);
      const near = Math.round(clamp(s.x));
      if (near !== s.shown) setActive((s.shown = near));
    };
    const tick = (now) => {
      raf = 0;
      let dt = Math.min(0.064, (now - last) / 1000);
      last = now;
      // Critically damped spring. It always starts from the live position and
      // speed, so a new target or a grab mid-flight never causes a jump.
      const w = (2 * Math.PI) / s.response;
      for (; dt > 0; dt -= 0.004) {
        const h = Math.min(dt, 0.004);
        s.v += (-w * w * (s.x - s.target) - 2 * w * s.v) * h;
        s.x += s.v * h;
      }
      if (Math.abs(s.x - s.target) < 0.0005 && Math.abs(s.v) < 0.005) [s.x, s.v] = [s.target, 0];
      else run();
      draw();
    };
    const run = () => { raf ||= requestAnimationFrame(tick); };
    const glide = (to, response = 0.45) => {
      clearTimeout(settle);
      s.target = Math.round(clamp(to));
      s.response = response;
      if (still.matches) {
        [s.x, s.v] = [s.target, 0];
        draw();
        return;
      }
      if (!raf) last = performance.now();
      run();
    };
    // Left alone, the strip drifts along and turns round at either end. A hand, a
    // focused card or the pause button stops it, and it eases back in afterwards.
    let [drift, way, rest] = [0, 1, 0];
    const busy = (wait = 2500) => { drift = 0; rest = performance.now() + wait; };
    const drifting = (dt) => {
      if (raf || drag) return;
      const go = play.current && performance.now() > rest && !el.querySelector(".card:focus-visible");
      if (s.x >= LAST - 0.02) way = -1;
      if (s.x <= 0.02) way = 1;
      const near = Math.min(1, (way > 0 ? LAST - s.x : s.x) + 0.12); // slow down before turning
      drift += ((go ? way * PACE * near : 0) - drift) * (1 - Math.exp(-3 * dt));
      if (Math.abs(drift) < 0.002) return;
      s.x = clamp(s.x + drift * dt);
      s.target = Math.round(s.x);
      draw();
    };
    // Only a hand that moves counts: a mouse left resting here while the page scrolls does not.
    const stir = (e) => { if (e.movementX || e.movementY) rest = Math.max(rest, performance.now() + 1500); };
    const hold = () => { clearTimeout(settle); cancelAnimationFrame(raf); raf = 0; };
    api.current = { glide, busy, get target() { return s.target; } };

    const measure = () => {
      step = cards.current[1].getBoundingClientRect().left - cards.current[0].getBoundingClientRect().left;
      draw();
    };

    const down = (e) => {
      if (e.button || e.target.closest(".strip-play")) return;
      hold();
      busy();
      s.v = 0;
      const card = e.target.closest("[data-i]");
      drag = { id: e.pointerId, from: e.clientX, x: s.x, moved: false, card: card && Number(card.dataset.i), trail: [[e.timeStamp, e.clientX]] };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.from;
      if (!drag.moved && Math.abs(dx) < TAP) return;
      if (!drag.moved) {
        // Start from here, so passing the threshold doesn't make the strip hop.
        drag.moved = true;
        drag.from = e.clientX;
        el.dataset.dragging = "";
      }
      drag.trail = [...drag.trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]];
      const raw = drag.x - (e.clientX - drag.from) / step;
      const inside = clamp(raw);
      s.x = inside + rubber(raw - inside);
      draw();
    };
    const up = (e) => {
      if (e.pointerId !== drag?.id) return;
      busy();
      const { moved, card, trail } = drag;
      drag = null;
      delete el.dataset.dragging;
      if (!moved) return glide(e.type === "pointerup" && card !== null ? card : s.x);
      const [t0, x0] = trail[0];
      const dt = e.timeStamp - t0;
      s.v = dt > 0 && trail.length > 1 ? (-(e.clientX - x0) / dt / step) * 1000 : 0;
      const to = s.x + project(s.v);
      glide(to, 0.45 + Math.min(0.55, Math.abs(to - s.x) * 0.09));
    };
    // Sideways trackpad scrolling moves the strip; vertical scrolling is left to the page.
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      hold();
      busy();
      s.x = clamp(s.x + e.deltaX / step);
      s.v = 0;
      draw();
      settle = setTimeout(() => glide(s.x), 110);
    };

    measure();
    glide(START, 1.5);
    const size = new ResizeObserver(measure);
    size.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointermove", stir);
    const quit = still.matches ? () => {} : whileVisible(el, drifting);
    return () => {
      quit();
      hold();
      el.removeEventListener("pointermove", stir);
      size.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  // One tab stop for the whole strip; arrow keys walk through it.
  const keys = (e) => {
    const to = { ArrowLeft: api.current.target - 1, ArrowRight: api.current.target + 1, Home: 0, End: LAST }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = clamp(to);
    api.current.busy();
    api.current.glide(next);
    cards.current[next].focus({ preventScroll: true });
  };

  return (
    <div className="timeline" ref={root} role="group" aria-label="Timeline of work, 2024 to 2026. Use the arrow keys to move." onKeyDown={keys}>
      <ul className="strip">
        {timeline.map((t, i) => (
          <li key={t.src} style={{ "--i": i, "--shape": t.shape }}>
            <button
              type="button"
              className="card"
              data-i={i}
              data-on={i === active || undefined}
              ref={(el) => { cards.current[i] = el; }}
              tabIndex={i === active ? 0 : -1}
              aria-label={`${t.caption}, ${t.when}`}
              aria-current={i === active || undefined}
            >
              <img src={t.src} alt="" draggable="false" style={{ "--trim": t.trim ?? 0, objectPosition: `${t.at} 50%` }} />
            </button>
          </li>
        ))}
      </ul>
      <div className="strip-foot">
        <p className="strip-caption" aria-hidden="true">{timeline[active].caption}<span>{timeline[active].when}</span></p>
        <button type="button" className="strip-play" onClick={() => { play.current = !playing; setPlaying(!playing); }}>
          {playing ? "Pause" : "Play"}<span className="sr"> the timeline</span>
        </button>
      </div>
      <div className="ruler" aria-hidden="true">
        <ol>
          {timeline.map((t, i) => (t.when === timeline[i - 1]?.when ? null : (
            <li key={t.when} style={{ "--i": i }} data-on={t.when === timeline[active].when || undefined}>{t.when}</li>
          )))}
        </ol>
      </div>
    </div>
  );
}
