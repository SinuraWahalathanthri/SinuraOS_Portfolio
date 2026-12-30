import { useEffect, useRef } from "react";
import { skills } from "../content";
import { brands } from "../fx/brands";
import { calm } from "../fx/env";

const REACH = 130; // px around the pointer where icons grow

export default function Skills() {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.in = "";
      io.disconnect();
    }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    if (calm() || matchMedia("(hover: none)").matches) return () => io.disconnect();
    const tiles = [...el.querySelectorAll(".tile")];
    // Like a dock: the nearer the pointer, the larger the icon.
    const move = (e) => tiles.forEach((tile) => {
      const b = tile.parentElement.getBoundingClientRect();
      const d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.width / 2);
      tile.style.setProperty("--grow", 1 + 0.24 * Math.max(0, 1 - d / REACH) ** 1.5);
    });
    const leave = () => tiles.forEach((tile) => tile.style.removeProperty("--grow"));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="skills" ref={root}>
      {skills.map((group) => (
        <div key={group.name}>
          <h3>{group.name}</h3>
          <ul>
            {group.list.map(([name, icon], i) => (
              <li key={name} style={{ "--i": i, "--brand": brands[icon]?.colour ?? "#0b0b0c" }}>
                <span className="tile" aria-hidden="true">
                  {brands[icon] ? <svg viewBox="0 0 24 24"><path d={brands[icon].path} /></svg> : name}
                </span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
