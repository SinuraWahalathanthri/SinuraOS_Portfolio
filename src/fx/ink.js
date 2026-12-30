import { clamp, damp, program, smooth } from "./env";

// One hidden WebGL canvas paints every project picture, then each result is
// copied to that project's own 2D canvas.
const TRAIL = 8;
const vertex = `#version 300 es
  in vec2 aPos; out vec2 vUv;
  void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
const fragment = `#version 300 es
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uCover, uAnchor, uSeed;
  uniform float uAspect, uReveal, uColour, uTime;
  uniform vec3 uTrail[${TRAIL}];
  in vec2 vUv; out vec4 o;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.12; }
  void main() {
    vec2 q = vUv * vec2(uAspect, 1.0);
    float n = fbm(q * 3.4 + uTime * 0.05) - 0.5;
    float far = length(vec2(uAspect, 1.0));
    // Two waves of ink: the first brings the picture, the second its colour.
    float wet = uReveal * 1.75 - 0.3 - distance(q, uSeed * vec2(uAspect, 1.0)) / far + n * 0.75;
    float hue = uColour * 1.75 - 0.3 - distance(q, (1.0 - uSeed) * vec2(uAspect, 1.0)) / far - n * 0.75;
    float blot = 0.0; vec2 push = vec2(0.0);
    for (int i = 0; i < ${TRAIL}; i++) {
      vec2 d = q - uTrail[i].xy * vec2(uAspect, 1.0);
      float g = exp(-dot(d, d) * 34.0) * uTrail[i].z;
      blot += g; push += d * g;
    }
    hue = max(hue, (blot - 0.34 + n * 0.5) * 0.6);
    float edge = 1.0 - smoothstep(0.0, 0.3, wet);
    vec2 uv = vUv + vec2(n, -n) * edge * 0.12 - push * (0.32 + n * 0.4);
    uv = (uv - uAnchor) * uCover + uAnchor;
    vec3 c = texture(uMap, clamp(uv, 0.002, 0.998)).rgb;
    vec3 grey = vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(0.7, 0.7, 0.74);
    c = mix(grey, c, smoothstep(0.0, 0.03, hue));
    float a = smoothstep(0.0, 0.018, wet);
    o = vec4(c * a, a);
  }`;

let shared;
function setup() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return null;
  const ink = program(gl, vertex, fragment);
  gl.useProgram(ink.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(ink.p, "aPos");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const kit = { canvas, gl, u: ink.u, items: new Set(), raf: 0, last: 0, lost: false };
  // If the driver takes the canvas away, show the ordinary pictures again.
  canvas.addEventListener("webglcontextlost", () => {
    kit.lost = true;
    cancelAnimationFrame(kit.raf);
    kit.items.forEach((it) => { delete it.frame.dataset.ink; });
  });
  return kit;
}

function frame(now) {
  const { gl, u, canvas, items } = shared;
  const dt = Math.min(0.05, (now - shared.last) / 1000);
  shared.last = now;
  let busy = false;
  for (const it of items) {
    if (!it.near || !it.texture) continue;
    const box = it.frame.getBoundingClientRect();
    const middle = (box.top + box.height / 2) / innerHeight;
    if (box.top < innerHeight * 0.86) it.revealing = true;
    if (middle < 0.68) it.colouring = true;
    if (it.revealing) it.reveal = Math.min(1, it.reveal + dt / 1.5);
    if (it.colouring && it.reveal > 0.55) it.colour = Math.min(1, it.colour + dt / 1.6);
    let moving = 0;
    it.trail.forEach((p, i) => {
      const lead = i ? it.trail[i - 1] : it.pointer;
      p.x = damp(p.x, lead.x, 13, dt);
      p.y = damp(p.y, lead.y, 13, dt);
      p.z = damp(p.z, it.pointer.on * (1 - i / TRAIL), 5, dt);
      moving += p.z;
    });
    // Nothing left to animate: keep the finished picture and rest.
    const done = it.reveal === 1 && it.colour === 1 && moving < 0.01;
    if (done && it.done && !it.resized) continue;
    it.done = done;
    it.resized = false;
    busy = true;
    const [w, h] = [it.out.width, it.out.height];
    if (canvas.width < w) canvas.width = w;
    if (canvas.height < h) canvas.height = h;
    gl.viewport(0, canvas.height - h, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, it.texture);
    const [frameAspect, imageAspect] = [w / h, it.img.naturalWidth / it.img.naturalHeight];
    gl.uniform2f(u.uCover, Math.min(1, frameAspect / imageAspect), Math.min(1, imageAspect / frameAspect));
    gl.uniform2f(u.uAnchor, it.anchor, 1);
    gl.uniform2f(u.uSeed, it.seed[0], it.seed[1]);
    gl.uniform1f(u.uAspect, frameAspect);
    gl.uniform1f(u.uReveal, smooth(it.reveal));
    gl.uniform1f(u.uColour, smooth(it.colour));
    gl.uniform1f(u.uTime, now / 1000);
    gl.uniform3fv(u.uTrail, it.trail.flatMap((p) => [p.x, p.y, p.z]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    it.g.clearRect(0, 0, w, h);
    it.g.drawImage(canvas, 0, 0, w, h, 0, 0, w, h);
  }
  shared.raf = busy || [...items].some((i) => i.near && !i.done) ? requestAnimationFrame(frame) : 0;
}
const wake = () => {
  if (shared.raf || shared.lost) return;
  shared.last = performance.now();
  shared.raf = requestAnimationFrame(frame);
};

/** Paints `img` into `out` with ink. Returns a clean-up function, or null without WebGL. */
export function inkPicture(frameEl, img, out, { anchor = 0.5, seed = [0.1, 0.1] } = {}) {
  shared ??= setup();
  if (!shared || shared.lost) return null;
  const { gl, items } = shared;
  const it = {
    frame: frameEl, img, out, anchor, seed, g: out.getContext("2d"), near: false, reveal: 0, colour: 0,
    pointer: { x: 0.5, y: 0.5, on: 0 }, trail: Array.from({ length: TRAIL }, () => ({ x: 0.5, y: 0.5, z: 0 })),
  };
  items.add(it);
  let gone = false;
  img.decode().then(() => {
    if (gone || shared.lost) return;
    it.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, it.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    wake();
  }).catch(() => { delete frameEl.dataset.ink; });
  const size = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 1.5, 1600 / frameEl.clientWidth);
    out.width = Math.round(frameEl.clientWidth * ratio);
    out.height = Math.round(frameEl.clientHeight * ratio);
    it.resized = true;
    wake();
  });
  size.observe(frameEl);
  const io = new IntersectionObserver(([e]) => {
    it.near = e.isIntersecting;
    if (it.near) wake();
  });
  io.observe(frameEl);
  const move = (e) => {
    const box = frameEl.getBoundingClientRect();
    const [x, y] = [clamp((e.clientX - box.left) / box.width), 1 - clamp((e.clientY - box.top) / box.height)];
    if (!it.pointer.on) it.trail.forEach((p) => { if (p.z < 0.05) [p.x, p.y] = [x, y]; });
    Object.assign(it.pointer, { x, y, on: 1 });
    it.done = false;
    wake();
  };
  const leave = () => { it.pointer.on = 0; };
  frameEl.addEventListener("pointermove", move);
  frameEl.addEventListener("pointerleave", leave);
  return () => {
    gone = true;
    items.delete(it);
    size.disconnect();
    io.disconnect();
    if (it.texture) gl.deleteTexture(it.texture);
    frameEl.removeEventListener("pointermove", move);
    frameEl.removeEventListener("pointerleave", leave);
  };
}
