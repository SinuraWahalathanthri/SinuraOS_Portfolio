import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PROJECT_STEP, ring } from "../content";
import { ease, reducedMotion, stage } from "../stage";
import letters from "./letters.json";

const RADIUS = 4.3;
const STEP = (Math.PI * 2) / ring.length;
const { lerp, clamp, damp } = THREE.MathUtils;

// The card shader bends each picture around the ring and lets its lower edge
// trail behind the spin like cloth. Technique adapted from the free "Ombry"
// template on motionsites.ai; drag physics from the free "Renn" template.
const vertexShader = /* glsl */ `
  uniform float uBend, uSway, uTime, uFlutter;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float loose = pow(1.0 - uv.y, 1.7);
    float along = (uv.x - 0.5) * uSize.x + uSway * loose;
    float t = along * uBend;
    vec3 p = vec3(along, (uv.y - 0.5) * uSize.y, 0.0);
    vec3 n = vec3(0.0, 0.0, 1.0);
    if (uBend > 0.0001) {
      float h = sin(t * 0.5);
      p.x = sin(t) / uBend;
      p.z = -2.0 * h * h / uBend;
      n = vec3(sin(t), 0.0, cos(t));
    }
    p += n * (sin(uTime * 1.3 + uv.x * 4.0) * uFlutter + abs(uSway) * 0.35) * loose;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    float r = 0.09;
    vec2 q = abs(vUv - 0.5) * uSize - uSize * 0.5 + r;
    float d = length(max(q, 0.0)) - r;
    // fwidth is 0 across the flat middle, and smoothstep needs a real range
    float soft = max(fwidth(d), 0.0005);
    float edge = 1.0 - smoothstep(-soft, soft, d);
    vec4 c = texture2D(uMap, vUv);
    if (!gl_FrontFacing) c.rgb = mix(c.rgb, vec3(1.0), 0.55);
    float a = edge * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(c.rgb, a);
    #include <colorspace_fragment>
  }`;

function Ring() {
  const group = useRef();
  const cards = useRef([]);
  const textures = useLoader(THREE.TextureLoader, ring.map((c) => c.src));
  const { gl } = useThree();
  const still = useMemo(() => reducedMotion(), []);
  const spin = useRef({ angle: still ? 0 : -2.2, last: 0, sway: 0 });

  const materials = useMemo(
    () =>
      ring.map((card, i) => {
        const map = textures[i].clone();
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        map.needsUpdate = true;
        const width = Math.min(2.45, 1.45 * card.ratio);
        return new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: {
            uMap: { value: map },
            uSize: { value: new THREE.Vector2(width, width / card.ratio) },
            uBend: { value: 1 / RADIUS },
            uSway: { value: 0 },
            uTime: { value: 0 },
            uFlutter: { value: 0 },
            uOpacity: { value: 0 },
          },
        });
      }),
    [textures, gl],
  );
  useEffect(
    () => () => materials.forEach((m) => { m.uniforms.uMap.value.dispose(); m.dispose(); }),
    [materials],
  );

  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05);
    const s = spin.current;
    const f = stage.focus;
    const near = clamp(f, 0, 1);
    const leave = clamp(f - 3, 0, 1);

    // Free spin in the hero: idle drift plus whatever the visitor throws in.
    if (!stage.dragging) {
      stage.spin += stage.velocity * d * 60;
      stage.velocity *= Math.pow(0.94, d * 60);
      if (!still) stage.spin += d * 0.13 * (1 - near);
    }
    // In the projects, turn so that the right card faces the camera. The hero's
    // free angle unwinds to its nearest full turn on the way.
    const turn = Math.PI * 2;
    const rest = Math.round(stage.spin / turn) * turn;
    const slot = Math.max(0, Math.min(2, f - 1));
    const target = lerp(stage.spin, rest, near) - slot * PROJECT_STEP * STEP - leave * 0.9;
    s.angle = still ? target : damp(s.angle, target, 7, d);
    const speed = d > 0 ? (s.angle - s.last) / d : 0;
    s.last = s.angle;
    s.sway = damp(s.sway, clamp(-speed * 0.16, -0.55, 0.55), 6, d);
    group.current.rotation.y = s.angle;

    cards.current.forEach((mesh, i) => {
      const u = materials[i].uniforms;
      const a = Math.atan2(Math.sin(i * STEP + s.angle), Math.cos(i * STEP + s.angle));
      const front = 1 - THREE.MathUtils.smoothstep(Math.abs(a), 0.12, 0.62);
      u.uOpacity.value = damp(u.uOpacity.value, lerp(1, front, near) * (1 - leave), still ? 60 : 9, d);
      u.uBend.value = lerp(1, 0.25, near * front) / RADIUS;
      u.uSway.value = still ? 0 : s.sway;
      u.uTime.value = clock.elapsedTime + i;
      u.uFlutter.value = still ? 0 : 0.05 * (1 - near * 0.7);
      mesh.visible = u.uOpacity.value > 0.01;
    });
  });

  return (
    <group ref={group}>
      {ring.map((card, i) => {
        const a = i * STEP;
        return (
          <mesh
            key={card.src}
            ref={(m) => { if (m) cards.current[i] = m; }}
            position={[Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS]}
            rotation={[0, a, 0]}
            material={materials[i]}
            frustumCulled={false}
          >
            <planeGeometry args={[1, 1, 32, 16]} />
          </mesh>
        );
      })}
    </group>
  );
}

const font = new FontLoader().parse(letters);

function Letters() {
  const group = useRef();
  const glyphs = useRef([]);
  const still = useMemo(() => reducedMotion(), []);
  const { items, width } = useMemo(() => {
    let x = 0;
    const items = [..."SINURA"].map((char) => {
      const geometry = new TextGeometry(char, {
        font, size: 1, depth: 0.34, curveSegments: 14,
        bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.03, bevelSegments: 6,
      });
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      const w = box.max.x - box.min.x;
      geometry.center();
      const item = { char, geometry, x: x + w / 2 };
      x += w + 0.09;
      return item;
    });
    return { items, width: x - 0.09 };
  }, []);
  const born = useRef(null);

  useFrame(({ clock, pointer, viewport }, d) => {
    const t = clock.elapsedTime;
    born.current ??= t;
    const f = clamp(stage.focus, 0, 1);
    const end = ease(clamp((stage.finale - 0.6) / 0.4, 0, 1));
    const finale = stage.finale > 0;
    const out = finale ? 1 - end : ease(f);
    group.current.visible = out < 0.999;
    const narrow = viewport.aspect < 0.8;
    group.current.scale.setScalar((finale ? (narrow ? 0.62 : 1.25) : narrow ? 0.74 : 0.98));
    group.current.position.set(0, finale ? lerp(-3.5, narrow ? -0.4 : -0.55, end) : 0.35 + out * 4.5, finale ? 0 : -out * 2);
    glyphs.current.forEach((g, i) => {
      const intro = still ? 1 : clamp((t - born.current - 0.15 - i * 0.09) / 0.95, 0, 1);
      const e = 1 - Math.pow(1 - intro, 4);
      const mid = (i - 2.5) / 2.5;
      const reach = still ? 0 : Math.exp(-Math.pow(pointer.x * 1.6 - mid, 2) * 3);
      g.position.y = lerp(-3, 0, e) + (still ? 0 : Math.sin(t * 0.9 + i * 0.7) * 0.05) + out * i * 0.25 * (finale ? -1 : 1);
      g.rotation.x = damp(g.rotation.x, still ? 0 : -pointer.y * 0.35 * reach + (1 - e) * 1.6, 7, d);
      g.rotation.y = damp(g.rotation.y, (still ? 0 : pointer.x * 0.25 + reach * 0.35) + out * 1.4, 7, d);
      g.scale.setScalar(Math.max(0.001, e));
    });
  });

  return (
    <group ref={group}>
      {items.map(({ geometry, x }, i) => (
        <mesh key={i} ref={(m) => { if (m) glyphs.current[i] = m; }} geometry={geometry} position={[x - width / 2, 0, 0]}>
          <meshPhysicalMaterial color="#f01c05" roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Stars() {
  const ref = useRef();
  const positions = useMemo(() => {
    const out = new Float32Array(700 * 3);
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 700; i++) {
      out[i * 3] = (random() - 0.5) * 60;
      out[i * 3 + 1] = (random() - 0.5) * 34;
      out[i * 3 + 2] = -12 - random() * 18;
    }
    return out;
  }, []);
  useFrame((_, d) => {
    ref.current.visible = stage.finale > 0;
    ref.current.material.opacity = ease(stage.finale);
    if (!reducedMotion()) ref.current.rotation.z += d * 0.006;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color="#fff3df" size={1.8} sizeAttenuation={false} transparent depthWrite={false} />
    </points>
  );
}

function Rig() {
  const get = useThree((state) => state.get);
  const look = useRef(new THREE.Vector3());

  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [get]);

  useFrame(({ size, camera }) => {
    const aspect = size.width / size.height;
    const narrow = aspect < 0.8;
    const f = stage.finale > 0 ? 0 : stage.focus;
    const near = ease(clamp(f, 0, 1));
    const leave = clamp(f - 3, 0, 1);
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Hero: step back until the whole ring fits. Projects: card fills its half.
    const wide = Math.max(narrow ? 13.5 : 13.6, (narrow ? 3.55 : 6) / (half * aspect));
    const cardShare = narrow ? 0.88 : Math.min(0.54, 0.95 / aspect);
    const close = RADIUS + 2.45 / (2 * half * aspect * cardShare);
    const finale = stage.finale > 0;
    camera.position.set(0, finale ? 0 : lerp(narrow ? 5.2 : 4.3, 0, near), finale ? (narrow ? 16 : 13) : lerp(wide, close, near) + leave * 3);
    look.current.set(0, finale ? 0 : lerp(narrow ? 0.1 : -0.1, 0, near), 0);
    camera.lookAt(look.current);
    // Slide the picture off-centre to leave room for the words.
    const shiftX = narrow ? 0 : -0.205 * near;
    const lift = finale ? 0 : lerp(narrow ? 0.09 : 0.1, narrow ? 0.235 : 0, near);
    const shiftY = lift + leave * 0.8;
    camera.setViewOffset(size.width, size.height, shiftX * size.width, shiftY * size.height, size.width, size.height);
  });
  return null;
}

function Pause({ children }) {
  const ref = useRef();
  const { set, get } = useThree();
  // Stop rendering entirely while opaque sections cover the canvas.
  useEffect(() => {
    let last = true;
    const check = () => {
      if (stage.visible === last) return;
      last = stage.visible;
      set({ frameloop: last ? "always" : "demand" });
      get().gl.domElement.style.visibility = last ? "visible" : "hidden";
      if (last) get().invalidate();
    };
    const id = setInterval(check, 80);
    return () => clearInterval(id);
  }, [set, get]);
  useFrame(() => { ref.current.visible = stage.finale === 0; });
  return <group ref={ref}>{children}</group>;
}

export default function Scene({ onReady }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 34, near: 0.1, far: 80, position: [0, 4.3, 13] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={document.documentElement}
      eventPrefix="client"
      onCreated={onReady}
    >
      <directionalLight position={[4, 7, 6]} intensity={1.7} color="#fff1dc" />
      <directionalLight position={[-6, -2, 3]} intensity={0.8} color="#8fb6ff" />
      <Rig />
      <Letters />
      <Stars />
      <Suspense fallback={null}><Pause><Ring /></Pause></Suspense>
    </Canvas>
  );
}
