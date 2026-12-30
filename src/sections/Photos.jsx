import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { photos } from "../content";
import { calm, clamp, smooth } from "../fx/env";

const rand = (i, k) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
// Where each photo floats, as [column, row], leaving the middle free for the words.
const wide = [[1, 0], [3, 0], [0, 1], [4, 1], [1, 1], [3, 1], [0, 2], [4, 2], [1, 2], [3, 2], [2, 0], [0, 3], [3, 3], [1, 3], [4, 0]];
const tall = [[0, 0], [2, 1], [1, 1], [2, 4], [0, 2], [2, 2], [0, 3], [2, 3], [1, 4], [0, 5], [2, 5], [1, 0], [0, 4], [2, 0], [1, 5]];
const WAVE = 15; // photos in the room at once; the next ones wait in the distance
const tallRows = [-0.41, -0.28, -0.15, 0.17, 0.3, 0.43]; // share of the screen height

export default function Photos() {
  const root = useRef(null);
  const room = useRef(null);
  const words = useRef(null);
  const title = useRef(null);
  const dialog = useRef(null);
  const tiles = useRef([]);
  const held = useRef(0); // where the page was when a photo was opened
  const [open, setOpen] = useState(null);

  // Scrolling walks down a corridor hung with photos, then the walls let go and
  // the photos drift out into the space around you.
  useEffect(() => {
    if (calm()) return;
    const section = root.current;
    section.dataset.room = "";
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const box = section.getBoundingClientRect();
      const [vw, vh] = [document.documentElement.clientWidth, innerHeight];
      const walked = clamp(-box.top / (box.height - vh));
      const p = clamp(walked / 0.72);
      const turn = smooth(clamp((walked - 0.7) / 0.24)); // the first wave leaves, the second arrives
      const small = vw < 800;
      const spots = small ? tall : wide;
      look.x += (look.tx - look.x) * 0.06;
      look.y += (look.ty - look.y) * 0.06;
      const t = now / 1000;
      tiles.current.forEach((el, i) => {
        const side = i % 2 ? 1 : -1;
        const [col, row] = [Math.floor(i / 4), Math.floor(i / 2) % 2];
        const free = smooth(clamp((p - 0.24 - rand(i, 1) * 0.12) / 0.36));
        const walk = p * 900;
        const a = { x: side * vw * (small ? 0.44 : 0.4), y: (row - 0.5) * vh * 0.42, z: -col * 430 - 60 + walk, r: side * -68 };
        const [cx, cy] = spots[i % WAVE];
        const late = i >= WAVE;
        const deep = -rand(i, 4) * 320;
        const far = 1 - deep / 1100;
        const b = {
          x: ((small ? cx - 1 : cx - 2) * vw * (small ? 0.33 : 0.225) + (rand(i, 2) - 0.5) * vw * 0.03) * far,
          y: ((small ? tallRows[cy] : (cy - 1.5) * 0.25) + (rand(i, 3) - 0.5) * (small ? 0.02 : 0.06)) * vh * far,
          z: deep + Math.sin(t * 0.5 + i) * 14,
          r: 0,
        };
        if (!small && cy === 0 && photos[i].shape > 1) b.y += vh * 0.05; // tall ones clear the menu
        if (late) b.z -= 1950 * (1 - turn);
        else {
          b.x *= 1 + turn * 0.7;
          b.y *= 1 + turn * 0.7;
          b.z += turn * 1150;
        }
        const mix = (k) => a[k] + (b[k] - a[k]) * free;
        const shift = 1 + mix("z") / 500;
        el.style.transform = `translate(-50%, -50%) translate3d(${mix("x") - look.x * 46 * shift}px, ${mix("y") - look.y * 30 * shift + Math.sin(t * 0.7 + i * 2) * 6 * free}px, ${mix("z")}px) rotateY(${mix("r") + look.x * 5 * free}deg)`;
        // Faint before they reach you, so nothing ever fills the screen.
        const seen = clamp((mix("z") + 1900) / 900) * clamp((620 - mix("z")) / 260);
        el.style.opacity = seen;
        el.style.visibility = seen < 0.04 ? "hidden" : "";
      });
      const said = smooth(clamp((p - 0.52) / 0.16)) * (1 - Math.sin(turn * Math.PI)); // steps aside while the photos change
      words.current.style.opacity = said;
      words.current.style.transform = `translate(-50%, -50%) scale(${0.94 + said * 0.06})`;
      const name = 1 - smooth(clamp((p - 0.16) / 0.2));
      title.current.style.opacity = name;
      title.current.style.transform = `translate(-50%, -50%) scale(${1 + p * 1.6})`;
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(section);
    const move = (e) => {
      if (e.pointerType === "touch") return;
      look.tx = (e.clientX / innerWidth) * 2 - 1;
      look.ty = (e.clientY / innerHeight) * 2 - 1;
    };
    section.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      section.removeEventListener("pointermove", move);
      delete section.dataset.room;
    };
  }, []);

  // The page stays where it is while a photo is open. Pinching to zoom still works.
  useEffect(() => {
    const el = dialog.current;
    const stay = (e) => { if (!e.ctrlKey && !(e.touches?.length > 1)) e.preventDefault(); };
    // Browsers may not let every event of a fast scroll be cancelled, so also hold the place.
    const hold = () => { if (el.open && Math.abs(scrollY - held.current) > 1) scrollTo({ top: held.current, behavior: "instant" }); };
    addEventListener("scroll", hold);
    el.addEventListener("wheel", stay, { passive: false });
    el.addEventListener("touchmove", stay, { passive: false });
    return () => {
      removeEventListener("scroll", hold);
      el.removeEventListener("wheel", stay);
      el.removeEventListener("touchmove", stay);
    };
  }, []);

  // The chosen photo grows out of its place in the room, and shrinks back to it.
  const morph = (from, change, to) => {
    if (!document.startViewTransition || calm()) return change();
    from().style.viewTransitionName = "photo";
    const run = document.startViewTransition(() => {
      from().style.viewTransitionName = "";
      change();
      to().style.viewTransitionName = "photo";
    });
    run.finished.finally(() => { to().style.viewTransitionName = ""; });
  };
  const tile = (i) => () => tiles.current[i].firstElementChild;
  const large = () => dialog.current.querySelector("img");
  const show = (i) => morph(tile(i), () => {
    flushSync(() => setOpen(i));
    held.current = scrollY;
    dialog.current.showModal();
  }, large);
  const hide = () => morph(large, () => dialog.current.close(), tile(open));
  const step = (by) => setOpen((i) => (i + by + photos.length) % photos.length);
  const keys = (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const shown = photos[open ?? 0];

  return (
    <section className="photos" id="photos" ref={root} aria-labelledby="photos-title">
      <div className="photos-pin" ref={room}>
        <h2 id="photos-title" ref={title}>Photos</h2>
        <p className="photos-words" ref={words}>Hackathons, stages and the people I build with.</p>
        <ul>
          {photos.map((p, i) => (
            <li key={p.src} ref={(el) => { tiles.current[i] = el; }} style={{ "--shape": p.shape ?? 0.67, "--size": Math.min(1, Math.sqrt(0.67 / (p.shape ?? 0.67))) }}>
              <button type="button" onClick={() => show(i)} aria-label={`Open photo: ${p.alt}`}>
                <img src={p.src} alt="" loading="lazy" style={{ objectPosition: `${p.at ?? "50%"} 0` }} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog ref={dialog} className="viewer" aria-label="Photo" data-lenis-prevent onKeyDown={keys} onCancel={(e) => { e.preventDefault(); hide(); }}>
        <img src={shown.src} alt={shown.alt} onClick={hide} />
        <div className="viewer-bar">
          <p><strong>{shown.name}</strong><span>{[shown.when, shown.note, shown.credit].filter(Boolean).join(". ")}</span></p>
          <div>
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
            <button type="button" onClick={hide}>Close</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
