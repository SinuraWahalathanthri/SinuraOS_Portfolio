// Draws Night Drive: a road under the stars, in greys. Colour comes only from the
// lamps on the cars: red for tail lights, amber for a car that is about to turn, and
// blue for your own jet.
import { projects } from "../content";
import { BLINK, FAR, signalling } from "./drive";
import { clamp } from "./env";
import { hash } from "./sky";

const EYE = 9; // metres from the camera to your car
const SEEN = 160; // how far roadside things are drawn
const ROAD = 4.3; // metres from the middle of the road to its edge
const PAINT = [[52, 54, 62], [78, 80, 90], [112, 114, 124], [36, 37, 43], [146, 147, 154]];
const SIGNS = projects.slice(0, 4).map((p) => p.name);
const grey = (rgb, k, a = 1) => `rgb(${rgb.map((c) => Math.round(Math.min(255, c * k))).join(" ")} / ${a})`;

export function view(g, c, w, h, t, { calm = false, touch = false } = {}) {
  const run = g.dist;
  const horizon = h * 0.42;
  const drop = h * (touch ? 0.39 : 0.43); // leaves room below for the dashboard, and on a phone the pedals
  const half = Math.min(w * 0.47, h * 0.6);
  const metre = half / ROAD; // on the plane of your car
  const bend = (Math.sin(run * 0.0041) + Math.sin(run * 0.0017 + 1)) * w * 0.11;
  const cam = g.px * 0.6 * ROAD;
  // World metres to the screen. x: right of the middle line, y: up, z: ahead of your bumper.
  const at = (x, y, z) => {
    const k = EYE / (Math.max(z, -7.5) + EYE);
    return [w / 2 + (x - cam) * metre * k + bend * (1 - k) ** 2 * (z > 0 ? 1 : 0), horizon + (drop - y * metre) * k, k];
  };
  const shape = (points, fill) => {
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  const glow = (x, y, r, rgb, a) => {
    if (r < 0.5 || a <= 0) return;
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, `rgb(${rgb} / ${a})`);
    light.addColorStop(0.35, `rgb(${rgb} / ${a * 0.3})`);
    light.addColorStop(1, `rgb(${rgb} / 0)`);
    c.globalCompositeOperation = "lighter";
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalCompositeOperation = "source-over";
  };

  c.save();
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  if (g.phase === "over" && !calm) c.translate(Math.sin(g.over * 70) * w * 0.012 * Math.exp(-g.over * 6), Math.cos(g.over * 58) * h * 0.012 * Math.exp(-g.over * 6));

  if (!calm && g.heat > 0.01) { // nitro pulls the view in, and shakes it a little
    const pull = 1 + g.heat * 0.07;
    c.translate(w / 2 + Math.sin(t * 47) * g.heat * w * 0.0012, horizon + Math.sin(t * 59) * g.heat * h * 0.0016);
    c.scale(pull, pull);
    c.translate(-w / 2, -horizon);
  }

  // Sky, stars, and two rows of hills that slide as the road bends.
  const night = c.createLinearGradient(0, 0, 0, horizon);
  night.addColorStop(0, "#0b0b0c"); night.addColorStop(0.55, "#0e0f12"); night.addColorStop(1, "#23252d");
  c.fillStyle = night;
  c.fillRect(-20, -20, w + 40, horizon + 21);
  const stars = Math.round(clamp((w * h) / 9000, 14, 130));
  for (let i = 0; i < stars; i++) {
    const [x, y] = [hash(i, 1), hash(i, 2) ** 1.3];
    const size = Math.max(0.6, Math.min(w, h) * 0.0011 * (1 + hash(i, 3) * 1.6));
    c.fillStyle = `rgb(245 245 242 / ${(0.25 + hash(i, 4) * 0.6) * (1 - y * 0.8) * (calm ? 0.8 : 0.7 + 0.3 * Math.sin(t * (1 + hash(i, 5) * 2) + i))})`;
    c.beginPath(); c.arc((((x * w - bend * 0.25) % w) + w) % w, y * horizon, size, 0, 7); c.fill();
  }
  [[0.1, "#17181d", 0.45, 5], [0.055, "#101114", 0.75, 9]].forEach(([tall, fill, slide, waves], n) => {
    c.beginPath(); c.moveTo(-20, horizon + 1);
    for (let i = 0; i <= 48; i++) {
      const x = (i / 48) * 1.04 - 0.02;
      const a = (x - (bend / w) * slide) * waves;
      c.lineTo(x * w, horizon - h * tall * (0.5 + 0.28 * Math.sin(a * 1.7 + n) + 0.2 * Math.sin(a * 3.1 + 2 + n)));
    }
    c.lineTo(w + 20, horizon + 1); c.fillStyle = fill; c.fill();
  });

  const land = c.createLinearGradient(0, horizon, 0, h);
  land.addColorStop(0, "#15161a"); land.addColorStop(0.35, "#0e0f11"); land.addColorStop(1, "#0b0b0c");
  c.fillStyle = land;
  c.fillRect(-20, horizon, w + 40, h - horizon + 20);

  // A strip across the road from z0 to z1, drawn in short lengths so that it follows the bend.
  const strip = (x0, x1, z0, z1, fill) => {
    const n = Math.max(1, Math.min(14, Math.ceil((z1 - z0) / (3 + z0 * 0.12))));
    const [a, b] = [[], []];
    for (let i = 0; i <= n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      a.push(at(x0, 0, z)); b.unshift(at(x1, 0, z));
    }
    shape([...a, ...b], fill);
  };
  for (let n = Math.floor((run - 7) / 9); n * 9 - run < SEEN; n++) if (n % 2) {
    const [z0, z1] = [Math.max(-7, n * 9 - run), n * 9 + 9 - run];
    strip(-60, 60, z0, z1, `rgb(255 255 255 / ${0.022 * clamp(1.2 - z0 / 90)})`);
  }
  const tar = c.createLinearGradient(0, horizon, 0, h);
  tar.addColorStop(0, "#24262c"); tar.addColorStop(0.2, "#1b1c21"); tar.addColorStop(1, "#141518");
  const lengths = [[60, FAR * 3], [20, 60], [4, 20], [-7, 4]];
  lengths.forEach(([a, b]) => strip(-ROAD * 1.06, ROAD * 1.06, a, b + 0.05, tar));
  lengths.forEach(([a, b]) => [-1, 1].forEach((s) => strip(s * ROAD - 0.07, s * ROAD + 0.07, a, b, `rgb(245 245 242 / ${a > 50 ? 0.35 : 0.8})`)));
  for (let n = Math.floor((run - 7) / 11); n * 11 - run < 120; n++) {
    const [z0, z1] = [Math.max(-7, n * 11 - run), n * 11 + 4.6 - run];
    if (z1 > z0) [-1, 1].forEach((s) => strip((s * ROAD) / 3 - 0.06, (s * ROAD) / 3 + 0.06, z0, z1, `rgb(245 245 242 / ${0.75 * clamp(1.15 - z0 / 110)})`));
  }

  // Headlights on the tar.
  const me = g.px * ROAD;
  if (g.phase !== "over") {
    const [, y0] = at(0, 0, 4); const [, y1] = at(0, 0, 60);
    const beam = c.createLinearGradient(0, y0, 0, y1);
    beam.addColorStop(0, "rgb(235 238 255 / 0.05)"); beam.addColorStop(0.5, "rgb(235 238 255 / 0.026)"); beam.addColorStop(1, "rgb(235 238 255 / 0)");
    c.globalCompositeOperation = "lighter";
    // Cones inside cones, so the light has no hard edge.
    const aim = g.vx * 1.6;
    for (let i = 1; i <= 7; i++) {
      const [a, b] = [[], []];
      for (const z of [4, 9, 15, 24, 36, 60]) {
        const wide = (0.5 + z * 0.052) * (i / 5);
        const x = me + (aim * z) / 60;
        a.push(at(x - wide, 0, z)); b.unshift(at(x + wide, 0, z));
      }
      shape([...a, ...b], beam);
    }
    c.globalCompositeOperation = "source-over";
  }

  // One car: a shaded body with a narrower cabin on top. `yaw` swings its nose sideways.
  const car = (x, z, { van, tint, yaw, signal }) => {
    const k = at(x, 0, z)[2];
    const u = metre * k;
    const wide = van ? 0.98 : 0.92;
    const long = van ? 4.9 : 4.4;
    const p = (px, y, pz) => at(x + px + (yaw * pz) / long, y, z + pz);
    const lit = clamp(1.25 - z / 75, 0.35, 1); // nearer cars catch your headlights
    const f = (v) => grey(tint, v * lit);
    const side = x + yaw * 0.5 > cam ? -1 : 1; // the side that faces the camera

    const [sx, sy] = p(0, 0, long * 0.45);
    c.fillStyle = "rgb(0 0 0 / 0.5)";
    c.beginPath(); c.ellipse(sx, sy, u * 1.08, Math.max(1, (p(0, 0, 0)[1] - p(0, 0, long)[1]) * 0.56), 0, 0, 7); c.fill();
    for (const s of [-1, 1]) for (const wz of [long - 1.1, 0.15]) shape([p(s * wide, 0, wz), p(s * wide, 0.5, wz), p(s * (wide - 0.26), 0.5, wz), p(s * (wide - 0.26), 0, wz)], "#050506");
    for (const wz of [long - 1.1, 0.35]) shape([p(side * wide, 0, wz), p(side * wide, 0.55, wz), p(side * wide, 0.55, wz + 0.65), p(side * wide, 0, wz + 0.65)], "#050506");

    const [deck, nose, low] = van ? [2.25, 1.1, 0.3] : [0.86, 0.68, 0.26];
    if (van) {
      shape([p(side * wide, low, 0), p(side * wide, deck, 0.05), p(side * wide, deck, 3.7), p(side * wide, nose, long), p(side * wide, low, long)], f(0.55));
      shape([p(-wide, deck, 0.05), p(wide, deck, 0.05), p(wide, deck, 3.7), p(-wide, deck, 3.7)], f(1.35));
    } else {
      shape([p(side * wide, low, 0), p(side * wide, deck, 0.05), p(side * wide, nose, long), p(side * wide, low, long)], f(0.6));
      shape([p(-wide, deck, 0.05), p(wide, deck, 0.05), p(wide * 0.9, nose, long), p(-wide * 0.9, nose, long)], f(1.15));
      const [a, b, top] = [0.8, 0.6, 1.36];
      shape([p(side * a, 0.84, 0.45), p(side * b, top, 1.35), p(side * b, top, 2.5), p(side * a, 0.78, 3.4)], "#0c0d10");
      shape([p(-b, top, 1.35), p(b, top, 1.35), p(b, top, 2.5), p(-b, top, 2.5)], f(1.35));
      const glass = c.createLinearGradient(0, p(0, top, 1.35)[1], 0, p(0, 0.84, 0.45)[1] + 0.01);
      glass.addColorStop(0, "#33363f"); glass.addColorStop(1, "#0d0e11");
      shape([p(-a, 0.84, 0.45), p(-b, top, 1.35), p(b, top, 1.35), p(a, 0.84, 0.45)], glass);
    }
    // The back: panel, bumper, number plate, and a strip of tail light.
    const [l, , ] = p(-wide, 0, 0); const r = p(wide, 0, 0)[0];
    const Y = (y) => p(0, y, 0)[1];
    const back = c.createLinearGradient(0, Y(deck), 0, Y(low));
    back.addColorStop(0, f(1)); back.addColorStop(1, f(0.5));
    c.fillStyle = back;
    c.beginPath(); c.roundRect(l, Y(deck), r - l, Y(low) - Y(deck), u * 0.1); c.fill();
    c.fillStyle = "#08080a";
    c.beginPath(); c.roundRect(l + u * 0.12, Y(0.42), r - l - u * 0.24, Y(low) - Y(0.42), u * 0.05); c.fill();
    if (van) {
      c.fillStyle = "#0d0e11"; c.beginPath(); c.roundRect(l + u * 0.2, Y(2), r - l - u * 0.4, Y(1.35) - Y(2), u * 0.06); c.fill();
      c.fillStyle = f(0.35); c.fillRect((l + r) / 2 - u * 0.012, Y(2.2), Math.max(0.5, u * 0.024), Y(0.45) - Y(2.2));
    }
    if (u > 14) {
      const [pw, ph] = [u * 0.52, u * 0.15];
      c.fillStyle = "#b9b9b4";
      c.beginPath(); c.roundRect((l + r - pw) / 2, Y(0.58), pw, ph, u * 0.02); c.fill();
    }
    const lampY = Y(van ? 0.95 : 0.76);
    const lampH = Math.max(1, u * 0.1);
    c.fillStyle = "#ff3b30";
    for (const px of [l + u * 0.07, r - u * 0.45]) { c.beginPath(); c.roundRect(px, lampY, u * 0.38, lampH, lampH / 3); c.fill(); }
    for (const px of [l + u * 0.25, r - u * 0.25]) glow(px, lampY + lampH / 2, u * 0.75, "255 59 48", 0.34);

    if (!signal) return;
    // The signal: the whole corner blinks, and light runs along the back towards the turn.
    const beat = (t * BLINK) % 1;
    const on = calm || beat < 0.6;
    const edge = signal < 0 ? l : r;
    const y = lampY - lampH * 0.2;
    const tall = Math.max(3, u * 0.24);
    for (let i = 0; i < 3; i++) {
      const size = Math.max(2.5, u * 0.2);
      const px = edge - signal * (size * 0.5 + (2 - i) * size * 1.2);
      c.fillStyle = on && (calm || beat * 6 > i) ? "#ffb21a" : "#5a3c08";
      c.beginPath(); c.roundRect(px - size / 2, y, size, tall, size * 0.2); c.fill();
    }
    // An arrow beside the car, so the side is clear even far down the road. It never goes fully out.
    const s = Math.max(6, u * 0.34);
    const ax = edge + signal * (s * 0.9 + (calm ? 0 : beat * s * 0.5));
    const ay = y + tall / 2;
    c.strokeStyle = `rgb(255 178 26 / ${on ? 1 : 0.45})`; c.lineWidth = Math.max(2, s * 0.28); c.lineCap = c.lineJoin = "round";
    c.beginPath(); c.moveTo(ax, ay - s * 0.6); c.lineTo(ax + signal * s * 0.6, ay); c.lineTo(ax, ay + s * 0.6); c.stroke();
    if (on) glow(edge, ay, Math.max(16, u * 1.5), "255 178 26", 0.6);
  };

  // Your car: long, low and black, with two fins like ears and a jet at the back.
  const mine = (x, yaw) => {
    const u = metre;
    const long = 5;
    const p = (px, y, pz) => at(x + px + (yaw * pz) / long, y, pz);
    const f = (v, a) => grey([47, 49, 57], v, a);
    const both = (draw) => [-1, 1].forEach(draw);
    const edge = (points, a = 0.5) => {
      c.beginPath(); points.forEach(([px, py]) => c.lineTo(px, py));
      c.strokeStyle = `rgb(206 212 226 / ${a})`; c.lineWidth = Math.max(0.75, u * 0.012); c.lineJoin = "round"; c.stroke();
    };
    const side = x + yaw * 0.5 > cam ? -1 : 1;

    const [sx, sy] = p(0, 0, long * 0.42);
    c.fillStyle = "rgb(0 0 0 / 0.6)";
    c.beginPath(); c.ellipse(sx, sy, u * 1.2, (p(0, 0, 0)[1] - p(0, 0, long)[1]) * 0.56, 0, 0, 7); c.fill();
    // Nose and front wheels, under wing-shaped arches.
    both((s) => shape([p(s * 0.98, 0, 3.5), p(s * 0.98, 0.5, 3.5), p(s * 0.66, 0.5, 3.5), p(s * 0.66, 0, 3.5)], "#050506"));
    shape([p(-0.72, 0.6, 3), p(-0.5, 0.42, 4.7), p(-0.2, 0.34, 5.25), p(0, 0.38, 4.85), p(0.2, 0.34, 5.25), p(0.5, 0.42, 4.7), p(0.72, 0.6, 3)], f(0.95));
    both((s) => {
      const arch = [p(s * 0.58, 0.6, 3), p(s * 0.64, 0.68, 3.9), p(s * 0.8, 0.44, 5), p(s * 1.02, 0.5, 4.2), p(s * 1.04, 0.62, 3.2)];
      shape(arch, f(1.3)); edge(arch.slice(1, 5), 0.35);
      shape([p(s * 0.62, 0.3, 3), p(s * 0.62, 0.6, 3), p(s * 1.04, 0.62, 3.2), p(s * 1.02, 0.3, 3.2)], f(0.5));
    });
    // Body, waisted in the middle.
    shape([p(side * 0.98, 0.22, 0.2), p(side * 0.98, 0.84, 0.2), p(side * 0.72, 0.66, 2), p(side * 0.72, 0.6, 3), p(side * 0.72, 0.22, 3), p(side * 0.72, 0.22, 2)], f(0.55));
    shape([p(-0.7, 0.86, 0.1), p(0.7, 0.86, 0.1), p(0.72, 0.68, 2), p(0.72, 0.6, 3.1), p(-0.72, 0.6, 3.1), p(-0.72, 0.68, 2)], f(1.05));
    // Cockpit: two panes of black glass that meet in a ridge.
    both((s) => shape([p(s * 0.44, 0.7, 1.2), p(s * 0.24, 1.14, 1.9), p(s * 0.2, 1.1, 2.5), p(s * 0.36, 0.62, 3.5)], s === side ? "#1a1d25" : "#0a0b0e"));
    shape([p(-0.24, 1.14, 1.9), p(0.24, 1.14, 1.9), p(0.2, 1.1, 2.5), p(-0.2, 1.1, 2.5)], f(1.5));
    shape([p(-0.44, 0.74, 1.1), p(-0.24, 1.14, 1.9), p(0.24, 1.14, 1.9), p(0.44, 0.74, 1.1)], "#0c0e13");
    edge([p(-0.44, 0.74, 1.1), p(-0.24, 1.14, 1.9), p(0.24, 1.14, 1.9), p(0.44, 0.74, 1.1)], 0.6);
    shape([p(-0.05, 0.86, 0.1), p(0, 1.18, 1.5), p(0.05, 0.86, 0.1)], f(1.7)); // spine
    // Rear wheels and the arches over them.
    both((s) => {
      const [a, b] = [p(s * 0.6, 0, 0)[0], p(s * 1.06, 0, 0)[0]];
      const [y0, y1] = [p(0, 0.6, 0)[1], p(0, 0, 0)[1]];
      c.fillStyle = "#08080a"; c.beginPath(); c.roundRect(Math.min(a, b), y0, Math.abs(b - a), y1 - y0, u * 0.07); c.fill();
      c.fillStyle = "rgb(120 124 136 / 0.35)";
      for (let i = 0; i < 6; i++) { // tread, rolling
        const q = (i / 6 + g.dist * 0.45) % 1;
        c.fillRect(Math.min(a, b) + u * 0.03, y0 + (y1 - y0) * q, Math.abs(b - a) - u * 0.06, Math.max(0.6, u * 0.014));
      }
      shape([p(s * 0.58, 0.86, 0), p(s * 0.64, 0.92, 1.1), p(s * 0.72, 0.68, 2), p(s * 1.0, 0.7, 1.8), p(s * 1.1, 0.8, 0.9), p(s * 1.1, 0.78, 0)], f(1.35));
      const back = [p(s * 0.58, 0.42, 0), p(s * 0.58, 0.86, 0), p(s * 1.1, 0.78, 0), p(s * 1.12, 0.36, 0), p(s * 1.02, 0.5, 0), p(s * 0.68, 0.52, 0)];
      shape(back, f(0.8)); edge(back.slice(0, 4), 0.45);
    });
    // Back panel and the jet.
    shape([p(-0.6, 0.86, 0), p(0.6, 0.86, 0), p(0.6, 0.3, 0), p(0.4, 0.2, 0), p(-0.4, 0.2, 0), p(-0.6, 0.3, 0)], f(0.62));
    edge([p(-0.6, 0.86, 0), p(0.6, 0.86, 0)], 0.6);
    const [jx, jy] = p(0, 0.57, 0);
    const heat = g.heat;
    [[0.27, "#8b8f9b"], [0.235, "#15161a"], [0.19, "#3a3d47"], [0.165, "#08080a"]].forEach(([r, fill]) => { c.fillStyle = fill; c.beginPath(); c.arc(jx, jy, u * r, 0, 7); c.fill(); });
    c.strokeStyle = "#2c2f38"; c.lineWidth = u * 0.016;
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + g.dist * 0.2; c.beginPath(); c.moveTo(jx, jy); c.lineTo(jx + Math.cos(a) * u * 0.16, jy + Math.sin(a) * u * 0.16); c.stroke(); }
    const warm = (g.phase === "over" ? 0 : 0.25 + 0.35 * Number(Boolean(g.input.gas))) + heat;
    glow(jx, jy, u * (0.3 + heat * 0.5), "120 180 255", clamp(warm));
    // Lights: one red blade on each side, brighter under braking.
    const stop = g.phase === "run" && g.input.brake;
    both((s) => {
      shape([p(s * 0.64, 0.7, 0), p(s * 1.05, 0.72, 0), p(s * 1.05, 0.66, 0), p(s * 0.7, 0.62, 0)], stop ? "#ff6a5e" : "#ff3b30");
      const [lx, ly] = p(s * 0.86, 0.68, 0);
      glow(lx, ly, u * (stop ? 1 : 0.5), "255 59 48", stop ? 0.75 : 0.3);
      // The fins sweep up and out to a point, scooped on the inside.
      const [r, tip] = [p(s * 0.74, 0.86, 0), p(s * 1.16, 1.62, -0.25)];
      const inner = p(s * 0.86, 1.08, 0); const outer = p(s * 1.1, 0.79, 0); const curve = p(s * 1.16, 1.15, 0);
      shape([p(s * 0.9, 0.88, 1.7), tip, outer], f(1.15));
      c.beginPath(); c.moveTo(...r.slice(0, 2)); c.quadraticCurveTo(inner[0], inner[1], tip[0], tip[1]); c.quadraticCurveTo(curve[0], curve[1], outer[0], outer[1]); c.closePath();
      c.fillStyle = f(0.7); c.fill(); c.strokeStyle = "rgb(206 212 226 / 0.65)"; c.lineWidth = Math.max(0.75, u * 0.014); c.stroke();
    });
    const [pw, ph] = [u * 0.46, u * 0.125];
    c.fillStyle = "#0b0b0c"; c.beginPath(); c.roundRect(jx - pw / 2, p(0, 0.27, 0)[1], pw, ph, u * 0.02); c.fill();
    c.fillStyle = "#f5f5f2"; c.font = `700 ${ph * 0.82}px "Inter Variable", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("SINURA", jx, p(0, 0.27, 0)[1] + ph * 0.55);
    if (heat < 0.03) return;
    // Nitro: a blue flame with a white heart.
    const flick = calm ? 1 : 0.88 + 0.12 * Math.sin(t * 61) * Math.sin(t * 37);
    c.globalCompositeOperation = "lighter";
    [[0.25, 1.5, "70 130 255", 0.55], [0.17, 1.05, "130 190 255", 0.8], [0.09, 0.62, "255 255 255", 1]].forEach(([r, tall, rgb, a]) => {
      const [fw, fh] = [u * r, u * tall * heat * flick];
      const fire = c.createLinearGradient(0, jy, 0, jy + fh);
      fire.addColorStop(0, `rgb(${rgb} / ${a * heat})`); fire.addColorStop(1, `rgb(${rgb} / 0)`);
      const sway = -g.vx * u * 0.12;
      c.fillStyle = fire; c.beginPath(); c.moveTo(jx - fw, jy); c.quadraticCurveTo(jx - fw * 1.1, jy + fh * 0.5, jx + sway, jy + fh); c.quadraticCurveTo(jx + fw * 1.1, jy + fh * 0.5, jx + fw, jy); c.arc(jx, jy, fw, 0, Math.PI, true); c.fill();
    });
    c.globalCompositeOperation = "source-over";
    glow(jx, jy + u * 0.2, u * 1.9 * heat, "90 150 255", 0.5 * heat);
  };

  const things = g.cars.map((o) => [o.z, () => car(o.x * ROAD, o.z, { van: o.van, tint: PAINT[o.paint], yaw: clamp(o.yaw * 0.55, -1, 1), signal: signalling(o) ? Math.sign(o.to - o.from) : 0 })]);
  for (let n = Math.ceil((run - 6) / 12); n * 12 - run < SEEN; n++) {
    const z = n * 12 - run;
    const fade = clamp(1.25 - z / 130);
    if (n % 2 === 0) things.push([z, () => [-1, 1].forEach((s) => {
      const [x, y, k] = at(s * ROAD * 1.2, 0, z);
      const u = metre * k;
      c.fillStyle = grey([150, 152, 160], fade * 0.8); c.fillRect(x - u * 0.05, y - u * 0.95, Math.max(1, u * 0.1), u * 0.95);
      c.fillStyle = `rgb(245 245 242 / ${fade})`; c.fillRect(x - u * 0.05, y - u * 0.88, Math.max(1, u * 0.1), Math.max(1, u * 0.2));
      glow(x, y - u * 0.78, u * 0.55, "245 245 242", 0.28 * fade);
    })]);
    [-1, 1].forEach((s) => {
      if (hash(n, s) < 0.45) return;
      const x = s * ROAD * (1.9 + hash(n, s + 7) * 3.2);
      const tall = 3.4 + hash(n, s + 3) * 4;
      things.push([z, () => {
        const [px, py, k] = at(x, 0, z); const u = metre * k; const tone = grey([24, 26, 31], 0.5 + 0.75 * clamp(1 - z / 100));
        for (let j = 0; j < 3; j++) shape([[px - u * tall * (0.25 - j * 0.055), py - u * tall * (0.1 + j * 0.24)], [px, py - u * tall * (0.55 + j * 0.225)], [px + u * tall * (0.25 - j * 0.055), py - u * tall * (0.1 + j * 0.24)]], tone);
        c.fillStyle = tone; c.fillRect(px - u * 0.09, py - u * tall * 0.12, u * 0.18, u * tall * 0.12);
      }]);
    });
    if (n % 18 === 0) things.push([z, () => {
      const s = (n / 18) % 2 ? 1 : -1;
      const [x, y, k] = at(s * ROAD * 1.95, 0, z); const u = metre * k;
      const name = SIGNS[Math.abs(n / 18) % SIGNS.length];
      const [bw, bh] = [u * 4.6, u * 1.5];
      c.fillStyle = grey([70, 72, 80], fade); [-1, 1].forEach((q) => c.fillRect(x + q * bw * 0.32 - u * 0.06, y - u * 2, u * 0.12, u * 2));
      c.fillStyle = grey([245, 245, 242], fade); c.beginPath(); c.roundRect(x - bw / 2, y - u * 2 - bh, bw, bh, u * 0.12); c.fill();
      c.fillStyle = "#0b0b0c"; c.font = `700 ${u * 0.66}px "Inter Variable", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(name, x, y - u * 2 - bh * 0.48, bw * 0.88);
    }]);
  }
  // Your best run stands across the road as a gantry. Drive under it to beat it.
  const line = g.gate - g.dist;
  if (g.gate !== null && line > -5) things.push([line, () => {
    const [x0, y0, k] = at(-ROAD * 1.15, 0, line); const [x1] = at(ROAD * 1.15, 0, line); const u = metre * k;
    c.fillStyle = "#8d8f97"; [x0, x1].forEach((x) => c.fillRect(x - u * 0.1, y0 - u * 5.6, u * 0.2, u * 5.6));
    c.fillStyle = "#f5f5f2"; c.beginPath(); c.roundRect(x0, y0 - u * 5.8, x1 - x0, u * 1.5, u * 0.1); c.fill();
    c.fillStyle = "#0b0b0c"; c.font = `700 ${u * 0.9}px "Inter Variable", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(`Your best: ${g.best} m`, (x0 + x1) / 2, y0 - u * 5.02);
  }]);
  things.push([0, () => mine(me, g.phase === "over" ? g.vx * 0.3 + 0.5 * (1 - Math.exp(-g.over * 5)) : g.vx * 0.42)]);
  things.sort((a, b) => b[0] - a[0]).forEach(([z, show]) => { if (z > -5) show(); });

  // Speed: the air streaks past.
  const rush = calm ? 0 : g.heat;
  if (rush > 0.02) for (let i = 0; i < 34; i++) {
    const z = 70 - ((run * 1.1 + hash(i, 21) * 74) % 74);
    const x = (hash(i, 22) - 0.5) * 34 + cam; const y = 0.6 + hash(i, 23) * 9;
    if (Math.abs(x - me) < 2.4 && y < 3) continue;
    const [x0, y0] = at(x, y, z); const [x1, y1, k] = at(x, y, z + 5);
    c.strokeStyle = `rgb(200 220 255 / ${0.4 * rush * clamp(1.1 - z / 70)})`; c.lineWidth = Math.max(0.6, metre * k * 0.03);
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }

  if (g.phase === "over" && !calm) {
    for (const d of g.debris) {
      const [x, y, k] = at(me + d.x, d.y, d.z);
      c.save(); c.translate(x, y); c.rotate(d.spin + g.over * d.vx * (d.y > 0.05 ? 1 : 0));
      c.fillStyle = `rgb(235 235 230 / ${clamp(1.6 - g.over * 0.5, 0.25)})`;
      const u = metre * k * d.size; c.fillRect(-u, -u * 0.5, u * 2, u); c.restore();
    }
    const [x, y] = at(me, 0.7, 4);
    glow(x, y, h * 0.7, "255 240 220", 0.9 * Math.exp(-g.over * 9));
  }
  c.restore();
}
