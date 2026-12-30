export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (t) => t * t * (3 - 2 * t);

// Frame-rate independent easing towards a target.
export const damp = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);

export function program(gl, vertex, fragment) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i);
    uniforms[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
  }
  return { p, u: uniforms };
}

// Runs `frame(dt, t)` only while the element is on screen and the tab is visible.
export function whileVisible(el, frame, { fps = 0, margin = "0px" } = {}) {
  let [raf, last, seen] = [0, 0, false];
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (fps && now - last < 1000 / fps - 2) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt, now / 1000);
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === seen) return;
    seen = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (seen) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }, { rootMargin: margin });
  io.observe(el);
  return () => { io.disconnect(); cancelAnimationFrame(raf); };
}
