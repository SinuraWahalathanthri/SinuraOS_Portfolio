import { clamp } from "./env";

export const SHADES = ["#2b2b33", "#4a4a55", "#787884", "#b2b2ba", "#f5f5f2"];
export const hash = (x, y) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1;

/** Returns the night sky at one text cell: a shooting star every seven seconds, and stars that twinkle. */
export function sky(t, cols, rows) {
  const shot = ((t * 0.14) % 1) * 3.2;
  const [sx, sy] = [cols * (0.95 - shot * 0.5), rows * (0.04 + shot * 0.24)];
  return (x, y, touch = 0) => {
    const trail = (x - sx) / cols;
    if (shot < 1.1 && trail > 0 && trail < 0.12 && Math.abs(y - (sy - (x - sx) * 0.24)) < 0.6) return [trail < 0.012 ? "*" : "-", trail < 0.03 ? 4 : 2];
    const star = hash(x + 0.5, y + 0.25);
    if (star <= 0.988 - touch * 0.05) return null;
    const twinkle = Math.sin(t * (0.8 + ((star * 40) % 1.6)) + star * 900);
    return [star > 0.9965 ? "+" : ".", clamp(Math.round(1.6 + twinkle * 1.2 + touch * 2.4), 0, 4)];
  };
}
