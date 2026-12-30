import { clamp } from "./env";
import { MONO } from "./ascii";
import { hash } from "./sky";

const EDGE = " .:-=+*#";
const CODE = "01<>/{}[]=+*#%$&@";
const COMMAND = "> whoami";
// When each part ends, in milliseconds.
const [ASKED, TYPED, HELD, DONE] = [240, 640, 900, 1280];
const BLOCK = 7; // cells across one block of real lettering as it takes over

/**
 * The name's entrance: a typed command, the name answered in characters, a glitch,
 * then the real letters. `heading` holds .char elements; `canvas` covers it and the
 * line above. Calls done() at the end. Returns a function that ends it early.
 */
export function boot(heading, canvas, done) {
  let [raf, over] = [0, false];
  const width = innerWidth;
  // Browsers also send these events while a page settles, so check that something moved.
  const scrolled = () => { if (scrollY > 4) finish(); };
  const resized = () => { if (innerWidth !== width) finish(); };
  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    removeEventListener("scroll", scrolled);
    removeEventListener("resize", resized);
    done();
  };

  const start = () => {
    if (over) return;
    const box = canvas.getBoundingClientRect();
    const chars = [...heading.querySelectorAll(".char")];
    const style = getComputedStyle(heading);
    const size = parseFloat(style.fontSize);
    const ratio = Math.min(devicePixelRatio, 2);
    const [w, h] = [Math.round(box.width * ratio), Math.round(box.height * ratio)];
    [canvas.width, canvas.height] = [w, h];
    const g = canvas.getContext("2d");
    g.letterSpacing = "0px"; // a canvas in the page picks up the spacing of the heading

    // The real lettering, drawn exactly where the page has it.
    const real = document.createElement("canvas");
    [real.width, real.height] = [w, h];
    const r = real.getContext("2d");
    r.scale(ratio, ratio);
    r.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
    r.fillStyle = style.color;
    const m = r.measureText("H");
    const [up, down] = [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent];
    const spots = chars.map((c) => {
      const b = c.getBoundingClientRect();
      const spot = { x: b.left - box.left, y: b.top - box.top + (b.height - up - down) / 2 + up, right: b.right - box.left };
      r.fillText(c.textContent, spot.x, spot.y);
      return spot;
    });

    // The same picture, one pixel per text cell.
    const font = clamp(size / 15, 3.6, 9);
    const ink = style.color;
    const type = (scale) => `700 ${font * ratio * scale}px ${MONO}`;
    g.font = type(1);
    g.textBaseline = "top";
    const [cw, ch] = [g.measureText("M".repeat(20)).width / 20, font * ratio];
    const [cols, rows] = [Math.ceil(w / cw), Math.ceil(h / ch)];
    const small = document.createElement("canvas");
    [small.width, small.height] = [cols, rows];
    const s = small.getContext("2d", { willReadFrequently: true });
    s.imageSmoothingQuality = "high";
    s.drawImage(real, 0, 0, w, h, 0, 0, w / cw, h / ch);
    const { data } = s.getImageData(0, 0, cols, rows);
    const cover = (x, y) => data[(y * cols + x) * 4 + 3] / 255;
    // Which letter each cell belongs to, so they can be typed in order.
    const owner = new Int16Array(cols * rows).fill(-1);
    const line = size * 0.5 * ratio;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (cover(x, y) < 0.06) continue;
        const [px, py] = [(x + 0.5) * cw, (y + 0.5) * ch];
        let near = 1e9;
        spots.forEach((p, i) => {
          const dx = Math.max(p.x * ratio - px, 0, px - p.right * ratio);
          const d = dx + Math.max(0, Math.abs(py - (p.y * ratio - size * 0.3 * ratio)) - line) * 4;
          if (d < near) [near, owner[y * cols + x]] = [d, i];
        });
      }
    }

    const prompt = clamp(size / 7, 12, 17) * ratio;
    let begin = 0;
    const frame = (now) => {
      begin ||= now;
      const t = now - begin;
      if (t >= DONE) return finish();
      raf = requestAnimationFrame(frame);
      const tick = Math.floor(t / 45); // the glitch jumps; it does not glide
      g.clearRect(0, 0, w, h);
      g.fillStyle = ink;

      // The command, above the first letter.
      if (t < HELD) {
        const typed = COMMAND.slice(0, Math.ceil(clamp(t / (ASKED - 60)) * COMMAND.length));
        g.font = `500 ${prompt}px ${MONO}`;
        g.letterSpacing = "0px";
        g.globalAlpha = 0.75;
        g.fillText(typed, spots[0].x * ratio, prompt * 0.3);
        g.globalAlpha = 1;
        if (t < ASKED) g.fillRect(spots[0].x * ratio + g.measureText(typed).width + 2, prompt * 0.3, prompt * 0.55, prompt);
      }
      g.font = type(1.12); // a touch larger than its cell, for weight
      g.letterSpacing = `${-0.12 * cw}px`;
      if (t < ASKED) return;

      const written = clamp((t - ASKED) / (TYPED - ASKED)) * (chars.length + 1);
      const solid = clamp((t - HELD) / (DONE - HELD - 60));
      // Strongest halfway, gone by the end.
      const shake = t < TYPED - 80 ? 0.12 : Math.sin(clamp((t - TYPED + 80) / (DONE - TYPED + 40)) * Math.PI);
      for (let y = 0; y < rows; y++) {
        const band = Math.floor(y / 2);
        const kick = hash(band + 3, tick);
        const shift = kick > 0.62 ? Math.round((hash(tick, band) - 0.5) * shake * size * 0.55 * ratio) : 0;
        const row = Array(cols).fill(" ");
        let some = false;
        for (let x = 0; x < cols; x++) {
          const i = owner[y * cols + x];
          if (i < 0 || i >= written) continue;
          if (solid && hash(Math.floor(x / BLOCK) + 7, band + 11) < solid) continue;
          const v = cover(x, y);
          const fresh = written - i < 1.5 ? tick : Math.floor(tick / 3 + hash(x, y) * 3);
          row[x] = v > 0.8 ? CODE[Math.floor(hash(x + fresh * 13, y) * CODE.length)] : EDGE[Math.floor(v * (EDGE.length - 1))];
          some = true;
        }
        const top = Math.round(y * ch);
        if (some) {
          g.fillText(row.join(""), shift, y * ch);
          // A torn row leaves a fainter copy behind.
          if (Math.abs(shift) > 6) {
            g.globalAlpha = 0.3;
            g.fillText(row.join(""), -shift * 1.6, y * ch);
            g.globalAlpha = 1;
          }
        }
        if (!solid) continue;
        const tall = Math.round((y + 1) * ch) - top;
        for (let b = 0; b * BLOCK < cols; b++) {
          if (hash(b + 7, band + 11) >= solid) continue;
          const left = Math.round(b * BLOCK * cw);
          const wide = Math.min(w, Math.round((b + 1) * BLOCK * cw)) - left;
          if (wide > 0 && top + tall <= h) g.drawImage(real, left, top, wide, tall, left + shift, top, wide, tall);
        }
      }
      // The cursor runs along the baseline of the letter being typed.
      const at = spots[Math.floor(written)];
      if (at) g.fillRect(at.x * ratio, (at.y - size * 0.72) * ratio, size * 0.4 * ratio, size * 0.72 * ratio);
    };
    raf = requestAnimationFrame(frame);
  };

  addEventListener("scroll", scrolled, { passive: true });
  addEventListener("resize", resized);
  // Wait for the typeface, but never for long.
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(heading);
  Promise.race([
    document.fonts.load(`${fontWeight} ${fontSize} ${fontFamily}`, "Sinura"),
    new Promise((go) => { setTimeout(go, 700); }),
  ]).then(start).catch((error) => { console.error(error); finish(); });
  return finish;
}
