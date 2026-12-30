import { calm, clamp, damp, program, smooth, whileVisible } from "./env";

// Every card has three places to be: a book on the shelf, a piece of a curved
// ribbon, and a flat cell in the project grid. Scrolling blends between them.
// The world is measured in CSS pixels; the plane z = 0 matches the page exactly.
const SEGMENTS = 28;

const vertex = /* glsl */ `#version 300 es
  precision highp float;
  layout(location = 0) in vec3 aPos;
  layout(location = 1) in float aSide;
  uniform vec2 uView, uTilt, uBand;   // uBand: width and height of one piece of ribbon
  uniform vec3 uShelf, uSize;
  uniform vec4 uCell;                 // centre and size in the grid
  uniform float uP, uS, uR, uRoll, uToBand, uToGrid;
  out vec2 vUv;
  out float vSide, vLight, vFade;
  void main() {
    vec3 a = aPos * uSize;
    float cy = cos(uTilt.y), sy = sin(uTilt.y), cx = cos(uTilt.x), sx = sin(uTilt.x);
    a = vec3(a.x * cy + a.z * sy, a.y, a.z * cy - a.x * sy);
    a = vec3(a.x, a.y * cx - a.z * sx, a.y * sx + a.z * cx) + uShelf;

    float s = uS + aPos.x * uBand.x * 0.985;
    float th = s / uR;
    vec3 b = vec3(sin(th) * uR, aPos.y * uBand.y + s * 0.1, (cos(th) - 1.0) * uR + aPos.z * 3.0);
    b.xy = mat2(cos(uRoll), sin(uRoll), -sin(uRoll), cos(uRoll)) * b.xy;

    vec3 c = vec3(uCell.xy + aPos.xy * uCell.zw, aPos.z);
    vec3 p = mix(mix(a, b, uToBand), c, uToGrid);
    float w = max(uP - p.z, 1.0), n = 40.0, f = 12000.0;
    gl_Position = vec4(p.xy * uP / (uView * 0.5), (f + n) / (f - n) * w - 2.0 * f * n / (f - n), w);

    vUv = aPos.xy + 0.5;
    vSide = aSide;
    float band = uToBand * (1.0 - uToGrid);
    vLight = mix(1.0, 0.16 + 0.84 * smoothstep(-0.25, 0.85, cos(th)), band);
    vFade = mix(1.0, 1.0 - smoothstep(2.0, 3.0, abs(th)), band);
  }`;

const fragment = /* glsl */ `#version 300 es
  precision highp float;
  in vec2 vUv;
  in float vSide, vLight, vFade;
  uniform sampler2D uMap;
  uniform vec2 uCover, uAnchor, uPx;
  uniform float uFade, uRadius, uDim;
  out vec4 o;
  void main() {
    vec2 q = abs(vUv - 0.5) * uPx - uPx * 0.5 + uRadius;
    float d = length(max(q, 0.0)) - uRadius;
    float alpha = vSide > 0.5 ? 1.0 : 1.0 - smoothstep(-0.7, 0.7, d) * step(0.5, uRadius);
    vec2 uv = (vUv - uAnchor) * uCover + uAnchor;
    vec3 c = vSide > 1.5 ? vec3(0.34, 0.34, 0.33) : vSide > 0.5 ? vec3(0.86, 0.86, 0.83) : texture(uMap, uv).rgb;
    alpha *= vFade * uFade;
    if (alpha < 0.01) discard;
    o = vec4(c * vLight * uDim * alpha, alpha);
  }`;

// A thin box, finely cut along its width so it can bend. Side: 0 cover, 1 paper edge, 2 shaded edge.
function book() {
  const out = [];
  const quad = (a, b, c, d, side) => [a, b, c, a, c, d].forEach((v) => out.push(...v, side));
  for (let i = 0; i < SEGMENTS; i++) {
    const [l, r] = [i / SEGMENTS - 0.5, (i + 1) / SEGMENTS - 0.5];
    quad([l, -0.5, 0.5], [r, -0.5, 0.5], [r, 0.5, 0.5], [l, 0.5, 0.5], 0);
    quad([l, 0.5, 0.5], [r, 0.5, 0.5], [r, 0.5, -0.5], [l, 0.5, -0.5], 1);
  }
  quad([-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5], 2);
  quad([0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5], 2);
  return new Float32Array(out);
}

const inside = (x, y, poly) => poly.reduce((hit, [ax, ay], i) => {
  const [bx, by] = poly[(i + 1) % poly.length];
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit;
}, false);
const span = (p, from, to) => clamp((p - from) / (to - from));

/**
 * cards: [{ src, cell?: element, anchor?: 0..1 }] from the far end of the shelf to the near end.
 * onFrame(p, view) moves the words. onHover(index, x, y) labels the lifted book.
 * Returns a clean-up function, or null without WebGL.
 */
export function shelf({ section, pin, canvas, cards, onFrame, onHover, onLost }) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl || calm()) return null;
  const { p: prog, u } = program(gl, vertex, fragment);
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  const mesh = book();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const N = cards.length;
  const items = cards.map((card, k) => ({ ...card, k, lift: 0, over: 0, texture: null, aspect: 1.6, cellBox: [0, 0, 1, 1] }));
  let gone = false;
  let ready = false;
  const loads = items.map(async (it) => {
    const img = new Image();
    img.src = it.src;
    await img.decode();
    if (gone) return;
    const c = document.createElement("canvas");
    c.width = Math.min(1024, img.naturalWidth);
    c.height = Math.round((c.width * img.naturalHeight) / img.naturalWidth);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    it.aspect = c.width / c.height;
    it.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, it.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.generateMipmap(gl.TEXTURE_2D);
  });
  // A slow picture must not hold up the opening.
  Promise.race([Promise.allSettled(loads), new Promise((r) => setTimeout(r, 1800))]).then(() => { ready = true; });

  const view = { w: 1, h: 1, small: false };
  let line; // the shelf: from the far end to the near end
  const measure = () => {
    const [w, h] = [pin.clientWidth, pin.clientHeight];
    const ratio = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    Object.assign(view, { w, h, small: w < 800 });
    const { small } = view;
    const P = small ? 900 : Math.max(900, w * 0.95);
    // Ends are chosen on screen, then pushed out to their depth.
    const end = (x, y, scale) => [(x * w) / scale, (y * h) / scale, P - P / scale];
    line = small
      ? { P, a: end(-0.56, -0.02, 0.42), b: end(0.3, -0.4, 1.12), size: w * 0.56 }
      : { P, a: end(-0.53, 0.1, 0.4), b: end(0.335, -0.31, 1.14), size: Math.min(w * 0.25, h * 0.46) };
    const box = pin.getBoundingClientRect();
    items.forEach((it) => {
      if (!it.cell) return;
      const c = it.cell.getBoundingClientRect();
      it.cellBox = [c.left - box.left + c.width / 2 - w / 2, h / 2 - (c.top - box.top + c.height / 2), c.width, c.height];
    });
  };
  const place = (k) => line.a.map((v, i) => v + ((line.b[i] - v) * k) / (N - 1));
  const TILT = [0.17, 0.42];
  const project = ([x, y, z]) => { const s = line.P / (line.P - z); return [x * s + view.w / 2, view.h / 2 - y * s]; };
  const outline = (k, up = 0) => {
    const [x, y, z] = place(k);
    const [hw, hh] = [line.size / 2, line.size * 0.3125];
    const [c, s] = [Math.cos(TILT[1]) * hw, Math.sin(TILT[1]) * hw];
    return [[x - c, y - hh, z + s], [x + c, y - hh, z - s], [x + c, y + hh + up, z - s], [x - c, y + hh + up, z + s]].map(project);
  };

  const pointer = { x: 0, y: 0, on: false, dx: 0, dy: 0 };
  let [hovered, open, p] = [-1, 0, 0];
  const pick = () => {
    if (!pointer.on || p > 0.06 || open < 0.98) return -1;
    for (let k = N - 1; k >= 0; k--) if (inside(pointer.x, pointer.y, outline(k, k === hovered ? line.size * 0.2 : 0))) return k;
    return -1;
  };

  const draw = (dt, t) => {
    const box = section.getBoundingClientRect();
    // Follow the scroll closely, with a little weight.
    p = damp(p, clamp(-box.top / (box.height - view.h)), 14, dt);
    if (ready) open = Math.min(1, open + dt / 1.9);
    const next = pick();
    if (next !== hovered) {
      hovered = next;
      pin.style.cursor = hovered < 0 ? "" : "pointer";
      if (hovered < 0) onHover(-1);
    }
    if (hovered >= 0) {
      const top = outline(hovered, line.size * 0.17);
      onHover(hovered, (top[2][0] + top[3][0]) / 2, Math.min(top[2][1], top[3][1]));
    }
    pointer.dx = damp(pointer.dx, pointer.on ? pointer.x / view.w - 0.5 : 0, 4, dt);
    pointer.dy = damp(pointer.dy, pointer.on ? pointer.y / view.h - 0.5 : 0, 4, dt);
    onFrame(p, view);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { w, h, small } = view;
    const band = small ? w * 0.72 : Math.min(w * 0.34, h * 0.62);
    const radius = band * 1.75;
    gl.uniform2f(u.uView, w, h);
    gl.uniform1f(u.uP, line.P);
    gl.uniform2f(u.uBand, band, band * 0.625);
    gl.uniform1f(u.uR, radius);
    gl.uniform1f(u.uRoll, 0.05 + pointer.dx * 0.05);
    const travel = (p - 0.42) * band * 13;

    items.forEach((it) => {
      const { k } = it;
      it.lift = damp(it.lift, hovered < 0 ? 0 : Math.exp(-((k - hovered) ** 2) / 1.1), 11, dt);
      it.over = damp(it.over, hovered >= 0 && hovered !== k ? 1 : 0, 8, dt);
      const e = 1 - (1 - clamp(open * 1.7 - (1 - k / (N - 1)) * 0.7)) ** 4;
      const at = place(k - (1 - e) * 9);
      it.at = [at[0] - pointer.dx * 26, at[1] + it.lift * line.size * 0.17 + Math.sin(t * 0.8 + k * 0.6) * 2 + pointer.dy * 14, at[2]];
      it.enter = e;
      it.band = smooth(span(p, 0.07 + (1 - k / N) * 0.1, 0.27 + (1 - k / N) * 0.1));
      const j = it.cell ? it.order : 0;
      it.grid = it.cell ? smooth(span(p, 0.62 + j * 0.012, 0.8 + j * 0.012)) : 0;
      it.fade = it.cell ? 1 : 1 - smooth(span(p, 0.6, 0.72));
      it.s = (k - (N - 1) / 2) * band + travel;
      it.depth = (it.at[2] * (1 - it.band) + (Math.cos(it.s / radius) - 1) * radius * it.band) * (1 - it.grid);
    });
    [...items].sort((a, b) => a.depth - b.depth).forEach((it) => {
      if (!it.texture || it.enter < 0.001 || it.fade < 0.01) return;
      const size = [line.size, line.size * 0.625, line.size * 0.05];
      const [cx, cy, cw, ch] = it.cellBox;
      gl.bindTexture(gl.TEXTURE_2D, it.texture);
      gl.uniform3f(u.uShelf, ...it.at);
      gl.uniform3f(u.uSize, ...size);
      gl.uniform2f(u.uTilt, ...TILT);
      gl.uniform4f(u.uCell, cx, cy, cw, ch);
      gl.uniform1f(u.uS, it.s);
      gl.uniform1f(u.uToBand, it.band);
      gl.uniform1f(u.uToGrid, it.grid);
      gl.uniform2f(u.uCover, Math.min(1, 1.6 / it.aspect), Math.min(1, it.aspect / 1.6));
      gl.uniform2f(u.uAnchor, it.anchor ?? 0.5, 1);
      gl.uniform2f(u.uPx, cw, ch);
      gl.uniform1f(u.uRadius, it.grid * 6);
      gl.uniform1f(u.uFade, it.fade * smooth(clamp(it.enter * 3)));
      // The far end sinks into the dark; books beside the lifted one step back.
      const deep = 0.42 + 0.58 * (k01(it.k, N));
      gl.uniform1f(u.uDim, (deep + (1 - deep) * Math.max(it.band, it.lift)) * (1 - it.over * 0.35 * (1 - it.lift)));
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 4);
    });
  };

  const move = (e) => {
    const box = pin.getBoundingClientRect();
    Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top, on: !e.target.closest("a, .glyph") });
  };
  const leave = () => { pointer.on = false; };
  const size = new ResizeObserver(measure);
  size.observe(pin);
  measure();
  pin.addEventListener("pointermove", move);
  pin.addEventListener("pointerdown", move);
  pin.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", onLost); // the driver can take the canvas away at any time
  const quit = whileVisible(pin, draw);
  return {
    hovered: () => { hovered = pick(); return hovered; },
    stop() {
      gone = true;
      quit();
      size.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      pin.style.cursor = "";
      pin.removeEventListener("pointermove", move);
      pin.removeEventListener("pointerdown", move);
      pin.removeEventListener("pointerleave", leave);
      items.forEach((it) => it.texture && gl.deleteTexture(it.texture));
    },
  };
}
const k01 = (k, n) => Math.min(1, (k / (n - 1)) * 1.7);
