import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { fit, print } from "./ascii";
import { newGame, readBest, saveBest, score, step } from "./drive";
import { hud } from "./drive-hud";
import { driveSound, readMuted, saveMuted } from "./drive-sound";
import { view } from "./drive-view";
import { calm, clamp, whileVisible } from "./env";
import { SHADES } from "./sky";
import { holdPage } from "./still";

const KEYS = { a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "gas", arrowup: "gas", s: "brake", arrowdown: "brake", " ": "nitro", shift: "nitro" };
// For thumbs: steering on the left, pedals on the right.
const PADS = [["left", "◀\uFE0E"], ["right", "▶\uFE0E"], ["brake", "Brake"], ["nitro", "Nitro"], ["gas", "Gas"]];

/** Night Drive, full screen. `ref.current.open(box)` grows it out of that box on the page. */
export default function Arcade({ ref }) {
  const dialog = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const words = useRef(null);
  const pads = useRef(null);
  const api = useRef(null);
  const [news, setNews] = useState("");
  const [muted, setMuted] = useState(false); // the saved choice is read when the game opens

  useEffect(() => {
    const [box, area, el, text] = [dialog.current, stage.current, canvas.current, words.current];
    const g = el.getContext("2d");
    const page = holdPage(box);
    const held = []; // controls being held, newest last: { id: a key or a finger, does }
    let [game, grid, shut, sound, quiet] = [newGame(readBest()), null, null, null, readMuted()];
    const touch = matchMedia("(pointer: coarse)").matches;

    const build = () => {
      if (!el.clientWidth) return;
      const ratio = Math.min(devicePixelRatio, 2);
      [el.width, el.height] = [Math.round(el.clientWidth * ratio), Math.round(el.clientHeight * ratio)];
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      grid = fit(text, clamp(el.clientWidth / 68, 9, 14));
    };
    const best = () => Math.max(game.best, score(game));
    const pause = () => { if (game.phase === "run") { game.phase = "paused"; held.length = 0; setNews("Paused."); } };
    const go = () => {
      if (game.phase === "ready" || game.phase === "paused") game.phase = "run";
      else if (game.phase === "over" && game.over > 0.5) game = newGame(best(), "run"); // not while still holding on from the crash
      else return;
      setNews("Driving.");
    };
    const frame = (dt, t) => {
      if (!grid || !box.open) return;
      const down = (does) => held.some((h) => h.does === does);
      const way = held.findLast((h) => h.does === "left" || h.does === "right")?.does;
      const news = step(game, dt, { steer: way === "left" ? -1 : way ? 1 : 0, gas: down("gas"), brake: down("brake"), nitro: down("nitro") });
      if (news === "close") sound?.close();
      if (news === "crash") {
        sound?.crash();
        saveBest(score(game));
        setNews(`Crashed at ${score(game)} metres. ${score(game) > game.best ? "That is a new best." : `Your best is ${game.best}.`}`);
      }
      sound?.follow(game, t);
      const still = calm();
      view(game, g, grid.width, grid.height, t, { calm: still, touch });
      print(grid, SHADES, hud(game, grid.cols, grid.rows, t, { touch, calm: still }));
    };

    const show = () => { for (const pad of pads.current.children) pad.toggleAttribute("data-on", held.some((h) => h.does === pad.dataset.does)); };
    const release = (id) => { const i = held.findIndex((h) => h.id === id); if (i >= 0) held.splice(i, 1); show(); };
    const press = (id, does) => { if (held.some((h) => h.id === id && h.does === does)) return; release(id); held.push({ id, does }); show(); };
    const down = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if ((key === " " || key === "enter") && e.target.closest("button")) return; // that press is for the button
      if (key === " " || key === "enter" || KEYS[key]) e.preventDefault();
      if (!e.repeat && game.phase !== "run" && (key === " " || key === "enter" || KEYS[key] === "gas")) { go(); if (key === " ") return; } // starting is not a boost
      if (KEYS[key] && !(e.repeat && key === " ")) press(key, KEYS[key]);
      if (key === "p") pause();
      if (key === "m" && !e.repeat) api.current.mute();
    };
    const up = (e) => release(e.key.toLowerCase());
    const push = (e) => {
      if (e.button) return;
      area.setPointerCapture(e.pointerId);
      if (game.phase !== "run") go();
      slide(e);
    };
    // A thumb may slide from one pad to the next without lifting.
    const slide = (e) => {
      if (!e.buttons) return;
      const pad = [...pads.current.children].find((el) => { const b = el.getBoundingClientRect(); return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; });
      if (pad) press(e.pointerId, pad.dataset.does);
      else release(e.pointerId);
    };
    const lift = (e) => release(e.pointerId);
    const away = () => { held.length = 0; show(); pause(); };
    const hidden = () => { if (document.hidden) away(); };

    const from = (at) => {
      const t = [at.top, innerWidth - at.right, innerHeight - at.bottom, at.left].map((v) => `${Math.max(0, v)}px`);
      return [{ clipPath: `inset(${t.join(" ")})` }, { clipPath: "inset(0px 0px 0px 0px)" }];
    };
    let source;
    api.current = {
      mute() {
        quiet = !quiet;
        saveMuted(quiet);
        sound?.mute(quiet);
        setMuted(quiet);
      },
      open(at) {
        source = at;
        game = newGame(readBest());
        sound ??= driveSound(quiet);
        sound?.wake();
        held.length = 0;
        page.mark();
        box.showModal();
        area.focus({ preventScroll: true });
        build();
        setNews("");
        setMuted(quiet);
        if (!calm()) box.animate(from(at), { duration: 480, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" });
      },
      close() {
        if (!box.open || shut) return;
        away();
        sound?.rest();
        saveBest(score(game));
        const done = () => { shut = null; box.close(); };
        if (calm()) return done();
        shut = box.animate(from(source).reverse(), { duration: 260, easing: "ease-in", fill: "forwards" });
        shut.onfinish = () => { const a = shut; done(); a.cancel(); };
      },
    };

    const size = new ResizeObserver(build);
    size.observe(el);
    const quit = whileVisible(el, frame);
    box.addEventListener("keydown", down);
    box.addEventListener("keyup", up);
    area.addEventListener("pointerdown", push);
    area.addEventListener("pointermove", slide);
    area.addEventListener("pointerup", lift);
    area.addEventListener("pointercancel", lift);
    addEventListener("blur", away);
    document.addEventListener("visibilitychange", hidden);
    const leave = () => { if (box.open) saveBest(score(game)); };
    addEventListener("pagehide", leave);
    return () => {
      quit();
      size.disconnect();
      page.stop();
      sound?.end();
      box.removeEventListener("keydown", down);
      box.removeEventListener("keyup", up);
      area.removeEventListener("pointerdown", push);
      area.removeEventListener("pointermove", slide);
      area.removeEventListener("pointerup", lift);
      area.removeEventListener("pointercancel", lift);
      removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", hidden);
      removeEventListener("pagehide", leave);
    };
  }, []);
  useImperativeHandle(ref, () => ({ open: (at) => api.current.open(at) }), []);
  const close = () => api.current.close();
  const mute = (e) => {
    api.current.mute();
    if (e.detail) stage.current.focus({ preventScroll: true }); // clicked, not tabbed to: Space goes back to driving
  };

  return (
    <dialog ref={dialog} className="arcade" aria-label="Night Drive, a driving game" data-lenis-prevent onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="arcade-stage" ref={stage} tabIndex={-1}>
        <canvas ref={canvas} role="img" aria-label="A road at night under the stars. Dodge the traffic: W is the gas, S the brake, A and D steer, or use the arrow keys. Space is nitro, P pauses and M mutes." />
        <canvas ref={words} aria-hidden="true" />
        <div className="pads" ref={pads} aria-hidden="true">{PADS.map(([does, label]) => <span key={does} data-does={does}>{label}</span>)}</div>
      </div>
      <div className="arcade-bar">
        <button type="button" aria-pressed={muted} aria-label="Mute" onClick={mute}>{muted ? "Sound off" : "Sound on"}</button>
        <button type="button" onClick={close}>Close</button>
      </div>
      <p className="sr" role="status">{news}</p>
    </dialog>
  );
}
