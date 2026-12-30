export const MONO = 'ui-monospace, "Cascadia Mono", Consolas, Menlo, monospace';

/** Sizes a canvas to its box and works out a grid of monospace cells. */
export function fit(canvas, fontSize, leading = 1.12) {
  const ratio = Math.min(devicePixelRatio, 2);
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const g = canvas.getContext("2d");
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.font = `${fontSize}px ${MONO}`;
  g.textBaseline = "top";
  const cw = g.measureText("MMMMMMMMMM").width / 10;
  const ch = fontSize * leading;
  return { g, width, height, cw, ch, cols: Math.ceil(width / cw), rows: Math.ceil(height / ch) };
}

/**
 * Draws a character grid. `cell(x, y)` returns [character, shade 0..levels-1].
 * Cells of one shade in a row go out as a single string, which keeps it fast.
 */
export function print({ g, ch, cols, rows, width, height }, shades, cell) {
  g.clearRect(0, 0, width, height);
  for (let y = 0; y < rows; y++) {
    const lines = shades.map(() => null);
    for (let x = 0; x < cols; x++) {
      const hit = cell(x, y);
      if (!hit || hit[0] === " ") continue;
      const line = (lines[hit[1]] ??= Array(cols).fill(" "));
      line[x] = hit[0];
    }
    lines.forEach((line, i) => {
      if (!line) return;
      g.fillStyle = shades[i];
      g.fillText(line.join(""), 0, y * ch);
    });
  }
}
