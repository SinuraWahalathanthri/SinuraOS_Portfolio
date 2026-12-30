import { useEffect, useRef } from "react";
import { skills } from "../content";
import { reducedMotion } from "../stage";

// Even spread of points on a sphere, as in the free "Renn" template.
const points = skills.map((_, i) => {
  const y = ((i + 0.5) * 2) / skills.length - 1;
  const r = Math.sqrt(1 - y * y);
  const a = Math.PI * (3 - Math.sqrt(5)) * i;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

export default function SkillSphere() {
  const list = useRef(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const el = list.current;
    el.classList.add("is-3d");
    let pts = points.map((p) => [...p]);
    let [vx, vy, lastX, lastY, held, raf] = [0.004, 0.001, 0, 0, false, 0];

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!held) {
        // Friction eases a throw back down to a slow idle turn.
        vx += (Math.sign(vx || 1) * 0.003 - vx) * 0.04;
        vy += (0.0006 - vy) * 0.04;
      }
      const [cx, sx, cy, sy] = [Math.cos(vx), Math.sin(vx), Math.cos(vy), Math.sin(vy)];
      const rx = el.clientWidth * 0.4;
      const ry = el.clientHeight * 0.44;
      pts = pts.map(([x, y, z]) => {
        const x1 = x * cx + z * sx;
        const z1 = z * cx - x * sx;
        return [x1, y * cy - z1 * sy, y * sy + z1 * cy];
      });
      pts.forEach(([x, y, z], i) => {
        const s = el.children[i].style;
        s.transform = `translate(-50%,-50%) translate(${x * rx}px,${y * ry}px) scale(${0.72 + (z + 1) * 0.3})`;
        s.opacity = 0.3 + (z + 1) * 0.35;
        s.zIndex = Math.round(z * 100) + 100;
      });
      if (held) [vx, vy] = [0, 0];
    };
    const down = (e) => { held = true; [lastX, lastY] = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (!held) return;
      vx = (e.clientX - lastX) * 0.006;
      vy = (e.clientY - lastY) * 0.006;
      [lastX, lastY] = [e.clientX, e.clientY];
    };
    const up = (e) => {
      if (!held) return;
      held = false;
      vx = (e.clientX - lastX) * 0.006 || vx;
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) frame();
    });
    seen.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      el.classList.remove("is-3d");
      for (const li of el.children) li.removeAttribute("style");
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <ul className="sphere" ref={list}>
      {skills.map((s) => <li key={s}>{s}</li>)}
    </ul>
  );
}
