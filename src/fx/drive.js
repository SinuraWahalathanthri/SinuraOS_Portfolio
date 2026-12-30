// Night Drive: an endless road. This file is only the rules: `step` moves the world.
// drive-view.js draws it, and drive-hud.js writes the score over it.
import { clamp, damp, smooth } from "./env";

const LANES = [-2 / 3, 0, 2 / 3]; // the road runs from -1 to 1
export const FAR = 240; // metres
const LONG = 4.3; // nose to tail: closer than this and two cars touch
export const BLINK = 2.6; // flashes a second
/** True from the first flash until the car is in its new lane. */
export const signalling = (c) => c.signal > 0 && c.signal < c.warn + c.swerve;

// Speeds are in metres a second.
const TRAFFIC = 14;
export const TOP = 62;
const BOOST = 88;
export const SCORING = 60 / 3.6; // slower than this earns nothing, so nobody wins by crawling

const KEY = "night-drive-best";
export const readBest = () => { try { return Math.max(0, Math.floor(Number(localStorage.getItem(KEY)))) || 0; } catch { return 0; } };
export const saveBest = (n) => { try { if (n > readBest()) localStorage.setItem(KEY, String(n)); } catch { /* private window: the score lasts until you leave */ } };

/** phase: ready, run, paused or over. `v` is the speed you set off at. */
export const newGame = (best = 0, phase = "ready", v = 0) => ({
  phase, best, v, dist: 0, points: 0, time: 0, px: 0, vx: 0, input: {}, nitro: 0.6, heat: 0, close: 0, gate: null,
  cars: [], free: LANES.map((_, i) => i), over: 0, debris: [],
});
export const score = (g) => Math.floor(g.points);

/** How hard the road is by now: 0 at the start, nearly 1 after 5 km. */
const level = (g) => 1 - Math.exp(-g.points / 1700);

// A row is one or two cars side by side. Any turn is settled here, so a gap is always
// left, and always within one lane of wherever the last row let you through.
function row(g, z) {
  const hard = level(g);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  for (let tries = 0; tries < 40; tries++) {
    const count = Math.random() < 0.3 + 0.5 * hard ? 2 : 1;
    const from = [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, count);
    const to = [...from];
    if (Math.random() < 0.45 + 0.45 * hard) {
      const k = Math.floor(Math.random() * count);
      const open = [from[k] - 1, from[k] + 1].filter((l) => l >= 0 && l < 3 && !from.includes(l));
      if (open.length) to[k] = pick(open);
    }
    const free = [0, 1, 2].filter((l) => !to.includes(l));
    if (!g.free.every((a) => free.some((b) => Math.abs(a - b) < 2))) continue;
    g.free = free;
    from.forEach((lane, k) => g.cars.push({
      x: LANES[lane], from: LANES[lane], to: LANES[to[k]], z, at: 1.5 - 0.35 * hard + Math.random() * 0.9, signal: 0,
      warn: 1.2 - 0.3 * hard, swerve: 0.65 - 0.25 * hard, // seconds of signal before it moves, then to cross
      van: Math.random() < 0.22, paint: Math.floor(Math.random() * 5), yaw: 0,
    }));
    return;
  }
}

/**
 * Moves the world on by dt seconds. `input` is { steer: -1..1, gas, brake, nitro }.
 * Returns "crash" or "close" (a car passed within a hand's breadth) when that happens.
 */
export function step(g, dt, input) {
  if (g.phase === "over") {
    g.over += dt;
    g.heat = damp(g.heat, 0, 6, dt);
    for (const d of g.debris) {
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.vy -= 14 * dt;
      if (d.y < 0.03) Object.assign(d, { y: 0.03, vx: d.vx * 0.6, vy: -d.vy * 0.35, vz: d.vz * 0.6 });
    }
    return null;
  }
  if (g.phase !== "run") return null;
  g.input = input;
  g.time += dt;

  // Engine, brakes and nitro.
  g.burning = Boolean(input.nitro) && !input.brake && g.nitro > (g.burning ? 0 : 0.08);
  g.nitro = clamp(g.nitro + (g.burning ? -0.3 : 0.03) * dt);
  g.heat = damp(g.heat, Number(g.burning), g.burning ? 7 : 3, dt);
  if (input.brake) g.v -= 40 * dt;
  else if (g.burning) g.v += 46 * (1 - g.v / BOOST) * dt + 4 * dt;
  else if (g.v > TOP) g.v = Math.max(TOP, g.v - 13 * dt);
  else if (input.gas) g.v = Math.min(TOP, g.v + (24 * (1 - (g.v / TOP) ** 1.6) + 1) * dt);
  else g.v -= (3 + g.v * 0.09) * dt;
  g.v = clamp(g.v, 0, BOOST);
  g.dist += g.v * dt;
  if (g.v >= SCORING) g.points += g.v * dt;
  if (g.gate === null && g.best > 0 && g.best - g.points < FAR) g.gate = g.dist + g.best - g.points;

  // Steering needs the wheels to be rolling.
  g.vx = damp(g.vx, input.steer * 1.9 * clamp(g.v / 18), 13, dt);
  g.px = clamp(g.px + g.vx * dt, -0.8, 0.8);
  if (Math.abs(g.px) === 0.8) g.vx = 0;

  const last = Math.max(0, ...g.cars.map((c) => c.z));
  if (!g.cars.length) row(g, g.dist < 1 ? 110 : FAR);
  else if (g.next === undefined || last < FAR - g.next) {
    row(g, g.next === undefined ? last + 70 : last + g.next);
    g.next = 66 - 32 * level(g) + Math.random() * 12;
  }

  let news = null;
  g.close = Math.max(0, g.close - dt);
  const near = Math.max(6, g.v - TRAFFIC);
  for (const c of g.cars) {
    const was = c.z;
    c.z -= (g.v - TRAFFIC) * dt;
    if (c.to !== c.from && (c.signal || c.z / near < c.at + c.warn)) c.signal += dt;
    const x = c.from + (c.to - c.from) * smooth(clamp((c.signal - c.warn) / c.swerve));
    c.yaw = (x - c.x) / dt;
    c.x = x;
    if (was > 0 && c.z <= 0 && Math.abs(c.x - g.px) < 0.58) {
      g.nitro = clamp(g.nitro + 0.25);
      g.close = 1.1;
      news = "close";
    }
  }
  g.cars = g.cars.filter((c) => c.z > -8);
  if (!g.cars.some((c) => Math.abs(c.z) < LONG && Math.abs(c.x - g.px) < 0.37)) return news;
  g.phase = "over";
  g.burning = false;
  g.debris = Array.from({ length: 40 }, () => ({
    x: (Math.random() - 0.5) * 1.6, y: 0.4 + Math.random() * 0.8, z: 3 + Math.random() * 1.5, spin: Math.random() * 6, size: 0.05 + Math.random() * 0.16,
    vx: (Math.random() - 0.5) * 11 + g.vx * 2, vy: 2 + Math.random() * 6, vz: (Math.random() - 0.3) * 9,
  }));
  return "crash";
}

/**
 * What a careful driver would do now, as an `input` for step. Drives the preview.
 * Works back from three seconds ahead to find the side with the clearest way through.
 */
export function autopilot(g) {
  const [tick, spots, shift] = [0.1, 17, 1.5]; // one spot is a tenth of the road; a tick of steering covers 1.5
  const speed = g.v - TRAFFIC;
  const near = Math.max(6, speed);
  let next = Array.from({ length: spots }, (_, i) => -Math.min(...LANES.map((l) => Math.abs(l - (i - 8) / 10))));
  const hit = (i, time) => g.cars.some((c) => {
    if (Math.abs(c.z - speed * time) > LONG + near * tick * 0.6) return false;
    const signal = c.to === c.from ? 0 : c.signal ? c.signal + time : Math.max(0, time - (c.z / near - c.at - c.warn));
    const x = c.from + (c.to - c.from) * smooth(clamp((signal - c.warn) / c.swerve));
    return Math.abs(x - (i - 8) / 10) < 0.43;
  });
  const look = (list, i) => {
    const [a, b] = [Math.floor(clamp(i, 0, spots - 1)), Math.ceil(clamp(i, 0, spots - 1))];
    return Math.min(list[a], list[b]);
  };
  for (let n = 30; n > 0; n--) {
    const later = next;
    next = later.map((_, i) => (hit(i, n * tick) ? -100 + n : 0) + Math.max(look(later, i), look(later, i - shift) - 0.02, look(later, i + shift) - 0.02));
  }
  const here = g.px * 10 + 8;
  const [stay, left, right] = [look(next, here), look(next, here - shift) - 0.02, look(next, here + shift) - 0.02];
  const best = Math.max(stay, left, right);
  return { steer: stay === best ? 0 : left > right ? -1 : 1, gas: best > -40, brake: best <= -40, nitro: best > -1.5 && g.nitro > (g.burning ? 0.05 : 0.9) };
}
