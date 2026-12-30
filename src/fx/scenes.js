// Small moving drawings on a 100 × 100 field, in white. Experience.jsx turns them into text.
const TAU = Math.PI * 2;
const ink = (g, a) => { g.fillStyle = g.strokeStyle = `rgb(255 255 255 / ${a})`; };
const poly = (g, points) => { g.beginPath(); points.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
const line = (g, points, width) => { g.lineWidth = width; g.beginPath(); points.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };

export const scenes = {
  // A graduation cap, its tassel swinging.
  cap(g, t) {
    const turn = Math.sin(t * 0.9) * 5;
    g.translate(0, Math.sin(t * 1.3) * 2);
    ink(g, 0.42);
    g.beginPath();
    g.moveTo(26, 48); g.lineTo(26, 68); g.quadraticCurveTo(50, 84, 74, 68); g.lineTo(74, 48); g.fill();
    ink(g, 0.25);
    poly(g, [[5, 41], [50, 60], [95, 41], [95, 46], [50, 65], [5, 46]]);
    ink(g, 0.92);
    poly(g, [[50 + turn, 20], [95, 40], [50 - turn, 60], [5, 40]]);
    ink(g, 0.12);
    line(g, [[50, 40], [85, 45]], 3);
    const swing = Math.sin(t * 1.8) * 7;
    ink(g, 1);
    g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(85, 45); g.quadraticCurveTo(86, 60, 85 + swing, 72); g.stroke();
    poly(g, [[82 + swing, 71], [88 + swing, 71], [91 + swing * 1.3, 86], [80 + swing * 1.3, 86]]);
  },
  // A code window that types itself.
  terminal(g, t) {
    ink(g, 0.06); g.fillRect(6, 16, 88, 68);
    ink(g, 0.9); g.lineWidth = 2.2; g.strokeRect(6, 16, 88, 68);
    ink(g, 0.32); g.fillRect(6, 16, 88, 9);
    ink(g, 1); [12, 18, 24].forEach((x) => { g.beginPath(); g.arc(x, 20.5, 1.7, 0, TAU); g.fill(); });
    const rows = [[0, 14, 0, 20], [6, 10, 0, 26, 0, 12], [6, 22, 0, 8], [12, 12, 0, 30], [12, 24], [6, 6], [0, 6]];
    let left = (t % 9) * 34;
    let [cx, cy] = [13, 31];
    rows.forEach(([indent, ...words], r) => {
      let x = 13 + indent;
      words.forEach((w, i) => {
        if (left <= 0) return;
        if (!w) { x += 3; return; }
        const shown = Math.min(w, left);
        left -= w;
        ink(g, i ? 0.7 : 1);
        g.fillRect(x, 30 + r * 7.4, shown, 3.8);
        x += shown;
        [cx, cy] = [x + 1.5, 29 + r * 7.4];
      });
    });
    if (t % 1 < 0.6) { ink(g, 1); g.fillRect(cx, cy, 3, 5.4); }
  },
  // The Earth, and a satellite going round it.
  globe(g, t) {
    const [cx, cy, r] = [50, 51, 29];
    const a = t * 0.8;
    const [ox, oy] = [Math.cos(a) * 46, Math.sin(a) * 13];
    const [sx, sy] = [cx + ox * 0.94 + oy * 0.34, cy + oy * 0.94 - ox * 0.34];
    const satellite = () => {
      ink(g, 1); g.fillRect(sx - 2.6, sy - 2.6, 5.2, 5.2);
      ink(g, 0.7); g.fillRect(sx - 11, sy - 1.9, 7, 3.8); g.fillRect(sx + 4, sy - 1.9, 7, 3.8);
    };
    const orbit = (from, to, alpha) => { ink(g, alpha); g.lineWidth = 1.3; g.beginPath(); g.ellipse(cx, cy, 46, 13, -0.347, from, to); g.stroke(); };
    orbit(Math.PI, TAU, 0.25);
    if (Math.sin(a) < 0) satellite();
    g.fillStyle = "#1c1c1c"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    ink(g, 0.62); g.lineWidth = 1.7;
    for (let k = 0; k < 6; k++) {
      const c = Math.cos(t * 0.45 + (k * Math.PI) / 6);
      g.beginPath(); g.ellipse(cx, cy, Math.abs(c) * r, r, 0, c > 0 ? -Math.PI / 2 : Math.PI / 2, c > 0 ? Math.PI / 2 : (Math.PI * 3) / 2); g.stroke();
    }
    [-0.55, 0, 0.55].forEach((k) => { const w = Math.sqrt(1 - k * k) * r; line(g, [[cx - w, cy + k * r], [cx + w, cy + k * r]], 1.4); });
    ink(g, 0.95); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
    orbit(0, Math.PI, 0.6);
    if (Math.sin(a) >= 0) satellite();
  },
  // A phone with a heartbeat, for Lifeline.
  phone(g, t) {
    ink(g, 0.08); g.beginPath(); g.roundRect(27, 5, 46, 90, 8); g.fill();
    ink(g, 0.85); g.lineWidth = 2.4; g.stroke();
    g.beginPath(); g.roundRect(42, 9, 16, 3.6, 1.8); g.fill();
    const beat = 1 + 0.16 * Math.exp(-((t * 1.1) % 1) * 7);
    g.save(); g.translate(50, 31); g.scale(beat * 0.9, beat * 0.9);
    ink(g, 1); g.beginPath(); g.moveTo(0, 11);
    g.bezierCurveTo(-20, -3, -12, -15, 0, -6); g.bezierCurveTo(12, -15, 20, -3, 0, 11); g.fill(); g.restore();
    const head = (t * 26) % 42;
    const pulse = (x) => { const k = x / 42; return k < 0.3 ? 0 : k < 0.38 ? -3 : k < 0.48 ? 13 : k < 0.58 ? -8 : k < 0.66 ? 0 : k < 0.8 ? 2.5 : 0; };
    for (let x = 0; x < 40; x += 1) {
      const age = (head - x + 42) % 42;
      ink(g, Math.max(0.35, 1 - age / 30));
      line(g, [[30 + x, 66 - pulse(x)], [31 + x, 66 - pulse(x + 1)]], 2.8);
    }
    ink(g, 0.4); g.fillRect(34, 80, 20, 3); g.fillRect(34, 86, 12, 3);
  },
};
