// The only text characters in Night Drive: your score, your speed and what to press.
import { score, SCORING } from "./drive";

// Which of three dots are lit in each of five rows, for 0 to 9.
const FONT = [
  [7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1],
  [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7],
];

/** Returns `cell(x, y)` for ascii.js: the character and shade at that place, or null. */
export function hud(g, w, h, t, { touch = false, calm = false } = {}) {
  const cells = new Map();
  const put = (x, y, c, ink) => { if (x >= 0 && y >= 0 && x < w && y < h) cells.set(y * w + x, [c, ink]); };
  const centre = (text, y, ink) => { const x = Math.round((w - text.length) / 2); [...text].forEach((c, i) => put(x + i, y, c, ink)); };
  const horizon = Math.round(h * 0.42);

  // The score hangs in the sky, each numeral built out of itself.
  const n = score(g);
  const digits = String(n).padStart(5, "0");
  const big = w >= 110 && h >= 46 ? 2 : 1;
  const [pw, step5] = [big * 2, big * 8];
  const x0 = Math.round((w - digits.length * step5 + pw) / 2);
  const y0 = Math.max(3, Math.round(horizon * 0.42 - big * 5));
  const party = n >= 1000 && n % 1000 < 70 && g.phase === "run"; // like the dinosaur, it blinks at every thousand
  const lead = digits.length - String(n).length;
  if (!(party && !calm && Math.floor(t * 6) % 2)) [...digits].forEach((d, i) => {
    const turned = i < digits.length - 1 && i >= lead && n % 10 ** (digits.length - 1 - i) < 4 && n > 9 && g.phase === "run" && !calm;
    FONT[d].forEach((bits, r) => {
      for (let b = 0; b < 3; b++) if (bits & (4 >> b)) for (let yy = 0; yy < big; yy++) for (let xx = 0; xx < pw; xx++) {
        put(x0 + i * step5 + b * pw + xx, y0 + r * big + yy, turned ? "@#%*+=-"[Math.floor(Math.random() * 7)] : d, i < lead ? 0 : 4);
      }
    });
  });
  const under = y0 + 5 * big + 1;
  const record = g.best > 0 && n > g.best;
  centre(record ? "NEW BEST" : g.best ? `BEST ${String(g.best).padStart(5, "0")}` : "METRES", under, record ? 4 : 2);

  // The dashboard: what you are pressing, how fast you are going, how much nitro is left.
  const { steer = 0, gas, brake } = g.phase === "run" ? g.input : {};
  const kmh = g.phase === "run" || g.phase === "paused" ? Math.round(g.v * 3.6) : 0;
  const strip = (parts, y) => {
    let x = Math.round((w - parts.reduce((sum, [text]) => sum + text.length, 0)) / 2);
    parts.forEach(([text, ink]) => [...text].forEach((c) => put(x++, y, c, c === "." ? 1 : ink)));
  };
  const low = touch ? Math.round(h * 0.845) : h - 4;
  const lit = (on) => (on ? 4 : 2);
  strip([
    [touch ? "" : "A ", lit(steer < 0)], [steer < 0 ? "<<<  " : " <<  ", lit(steer < 0)],
    [`${String(kmh).padStart(3, "0")} KM/H `, g.burning ? 4 : 3], ["|".repeat(Math.min(14, Math.round(g.v / 6.3))).padEnd(14, "."), g.burning ? 4 : 3],
    [steer > 0 ? "  >>>" : "  >> ", lit(steer > 0)], [touch ? "" : " D", lit(steer > 0)],
  ], low);
  const full = Math.round(g.nitro * 14);
  const flame = g.burning && !calm ? [..."#".repeat(full)].map((c, i) => "#%*="[Math.floor(t * 18 + i) % 4]).join("") : "#".repeat(full);
  strip([
    [touch ? "" : "W GAS  ", lit(gas)], [g.burning ? "BOOST " : "NITRO ", g.burning || g.nitro >= 0.99 ? 4 : 3], [flame.padEnd(14, "."), g.burning ? 4 : 3],
    [touch ? "" : "  SPACE", lit(g.burning)], [touch ? "" : "  BRAKE S", lit(brake)],
  ], low + 2);

  const say = (lines) => lines.forEach(([text, ink], i) => centre(text, under + 2 + i * 2, ink));
  const blink = calm || t % 1.1 < 0.75;
  if (g.phase === "run" && g.close > 0) say([["CLOSE!  + NITRO", 4]]);
  else if (g.phase === "run" && g.v < SCORING && g.time > 3) say([[blink ? "SPEED UP TO SCORE" : "", 4]]);
  if (g.phase === "ready") say([["N I G H T   D R I V E", 4], [touch ? "PASS CARS CLOSELY FOR NITRO" : "PASS OTHER CARS CLOSELY TO FILL YOUR NITRO", 3], [blink ? (touch ? "TAP TO START, THEN HOLD GAS" : "HOLD W TO DRIVE") : "", 4]]);
  if (g.phase === "paused") say([["PAUSED", 4], [touch ? "TAP TO CARRY ON" : "PRESS SPACE TO CARRY ON", 3]]);
  if (g.phase === "over" && g.over > 0.5) say([["CRASHED", 4], [blink ? (touch ? "TAP TO DRIVE AGAIN" : "PRESS SPACE TO DRIVE AGAIN") : "", 3]]);
  return (x, y) => cells.get(y * w + x);
}
