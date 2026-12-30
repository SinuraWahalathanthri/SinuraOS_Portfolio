import { useLayoutEffect, useRef, useState } from "react";
import { boot } from "./boot";
import { calm } from "./env";
import { stickers } from "./stickers";

function Sticker({ art, colors }) {
  const pixels = art.flatMap((row, y) => [...row].map((c, x) => (colors[c] ? { x, y, fill: colors[c] } : null))).filter(Boolean);
  return (
    <svg viewBox="-1 -1 14 14" shapeRendering="crispEdges">
      {/* The paper edge: every pixel, one size up. */}
      <g fill="#f5f5f2">{pixels.map((p) => <rect key={`${p.x}-${p.y}`} x={p.x - 0.8} y={p.y - 0.8} width="2.6" height="2.6" />)}</g>
      {pixels.map((p) => <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1.02" height="1.02" fill={p.fill} />)}
    </svg>
  );
}

const words = ["Sinura", "Wahalathanthri"];

// The name boots up like a terminal (boot.js). Passing over one turns it into a sticker for a moment.
export default function Name() {
  const [popped, setPopped] = useState(() => new Set());
  const [over, setOver] = useState(-1);
  const heading = useRef(null);
  const screen = useRef(null);

  useLayoutEffect(() => {
    const el = heading.current;
    if (calm() || scrollY > 40) return;
    el.dataset.boot = ""; // hides the real letters until they are due
    const show = () => { delete el.dataset.boot; };
    const quit = boot(el, screen.current, show);
    return quit;
  }, []);

  const drop = (i) => setPopped((set) => { const next = new Set(set); next.delete(i); return next; });

  const enter = (i) => {
    setPopped((set) => new Set(set).add(i));
    setOver(i);
  };
  const leave = (i) => {
    setOver((now) => (now === i ? -1 : now));
    setTimeout(() => drop(i), 420);
  };

  return (
    <h1 className="name" ref={heading}>
      <span className="sr">Sinura Wahalathanthri</span>
      {words.map((word, w) => (
        <span className="word" key={word} aria-hidden="true">
          {[...word].map((char, k) => {
            const i = k + (w ? words[0].length : 0);
            const sticker = stickers[(i * 3) % stickers.length];
            return (
              <span
                className="glyph"
                key={k}
                data-pop={popped.has(i) || undefined}
                data-over={over === i || undefined}
                style={{ "--tilt": `${((i * 47) % 25) - 12}deg`, "--i": i }}
                onPointerEnter={() => enter(i)}
                onPointerLeave={() => leave(i)}
              >
                <span className="char">{char}</span>
                <span className="sticker"><Sticker {...sticker} /></span>
                <span className="tag">{sticker.label}</span>
              </span>
            );
          })}
        </span>
      ))}
      <canvas className="boot" ref={screen} aria-hidden="true" />
    </h1>
  );
}
