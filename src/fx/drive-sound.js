// The sounds of Night Drive, made on the spot with Web Audio: no files to load.
import { BLINK, signalling, TOP } from "./drive";
import { clamp } from "./env";

const KEY = "night-drive-muted";
export const readMuted = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
export const saveMuted = (on) => { try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* private window: remembered until you leave */ } };

/** Call it from a click or a key press, or the browser keeps it silent. Returns null without Web Audio. */
export function driveSound(muted) {
  if (!window.AudioContext) return null;
  const ctx = new AudioContext();
  const gain = (value, to) => { const n = ctx.createGain(); n.gain.value = value; n.connect(to); return n; };
  const ease = (param, value, time = 0.06) => param.setTargetAtTime(value, ctx.currentTime, time);
  const limit = ctx.createDynamicsCompressor();
  limit.connect(ctx.destination);
  const master = gain(muted ? 0 : 0.7, limit);

  // Engine: two rough notes and a deep one, behind a filter that opens with speed.
  const engine = gain(0, master);
  const muffle = ctx.createBiquadFilter();
  muffle.type = "lowpass";
  muffle.Q.value = 1.2;
  muffle.connect(engine);
  const notes = [["sawtooth", 1, 0.32], ["sawtooth", 1.507, 0.16], ["triangle", 0.5, 0.6]].map(([type, ratio, level]) => {
    const note = ctx.createOscillator();
    note.type = type;
    note.connect(gain(level, muffle));
    note.start();
    return [note, ratio];
  });

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const grain = noise.getChannelData(0);
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 2 - 1;
  // Wind and tyres.
  const wind = gain(0, master);
  const air = ctx.createBiquadFilter();
  air.type = "bandpass";
  air.frequency.value = 700;
  air.Q.value = 0.5;
  air.connect(wind);
  const loop = ctx.createBufferSource();
  loop.buffer = noise;
  loop.loop = true;
  loop.connect(air);
  loop.start();
  // The jet: the same noise, higher and louder.
  const jet = gain(0, master);
  const roar = ctx.createBiquadFilter();
  roar.type = "bandpass";
  roar.Q.value = 0.7;
  loop.connect(roar);
  roar.connect(jet);

  const burst = (type, from, to, level, length) => {
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(from, now);
    filter.frequency.exponentialRampToValueAtTime(to, now + length);
    const out = gain(level, master);
    out.gain.exponentialRampToValueAtTime(0.001, now + length);
    source.connect(filter).connect(out);
    source.start(now, Math.random() * 0.2, length);
  };
  const tone = (type, from, to, level, length, pan = 0) => {
    const now = ctx.currentTime;
    const note = ctx.createOscillator();
    note.type = type;
    note.frequency.setValueAtTime(from, now);
    note.frequency.exponentialRampToValueAtTime(to, now + length);
    const side = ctx.createStereoPanner();
    side.pan.value = pan;
    side.connect(master);
    const out = gain(level, side);
    out.gain.exponentialRampToValueAtTime(0.001, now + length);
    note.connect(out);
    note.start(now);
    note.stop(now + length);
  };

  let [lamp, burning] = [false, false];
  let sleep;
  return {
    wake() { clearTimeout(sleep); ctx.resume(); },
    mute(on) { ease(master.gain, on ? 0 : 0.7, 0.02); },
    /** Follows the game, once a frame. `t` is the clock the lamps blink to. */
    follow(g, t) {
      const running = g.phase === "run";
      // Four gears: the note climbs, drops back, and climbs again.
      const pace = clamp(g.v / TOP);
      const pull = g.input.gas || g.burning ? 1 : 0;
      const gear = Math.min(3, Math.floor(pace * 4));
      const hz = 40 + gear * 12 + (pace * 4 - gear) * 32 + pull * 5 + g.heat * 16 + Math.abs(g.vx) * 3;
      notes.forEach(([note, ratio]) => ease(note.frequency, hz * ratio, 0.09));
      ease(muffle.frequency, 190 + pace * 420 + pull * 190 + Math.abs(g.vx) * 60);
      ease(engine.gain, running ? 0.14 + pull * 0.07 : 0, running ? 0.12 : 0.05);
      ease(wind.gain, running ? pace * 0.04 + Math.abs(g.vx) * 0.012 : 0);

      ease(jet.gain, running ? g.heat * 0.3 : 0, 0.05);
      ease(roar.frequency, 700 + g.heat * 1300);
      if (g.burning && !burning) tone("sine", 90, 45, 0.7, 0.35); // the kick
      burning = Boolean(g.burning);

      // A relay clicks with the nearest lamp, on the side of the road where it is.
      const near = running ? g.cars.filter((c) => c.z > -2 && signalling(c)).sort((a, b) => a.z - b.z)[0] : null;
      const lit = Boolean(near) && (t * BLINK) % 1 < 0.6;
      if (near && lit !== lamp) tone("square", lit ? 1500 : 1050, lit ? 1100 : 800, 0.16 * clamp(1.2 - near.z / 90, 0.3), 0.035, clamp(near.x - g.px, -0.8, 0.8));
      lamp = lit;
    },
    /** A car goes by, very near. */
    close() { burst("bandpass", 1800, 380, 0.5, 0.32); },
    crash() {
      burst("lowpass", 5200, 160, 0.9, 0.75); // the hit
      burst("highpass", 3200, 6500, 0.22, 0.95); // glass
      tone("sine", 130, 34, 0.9, 0.5); // the thump
    },
    /** Falls silent, then lets the audio hardware sleep. */
    rest() {
      ease(engine.gain, 0, 0.04);
      ease(wind.gain, 0, 0.04);
      ease(jet.gain, 0, 0.04);
      clearTimeout(sleep);
      sleep = setTimeout(() => ctx.suspend(), 1200);
    },
    end() { clearTimeout(sleep); ctx.close(); },
  };
}
