"use client";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useScene } from "@/lib/store";
import { ClearWave, Lakehouse, Orders, PaperPlane, Receipts } from "./Nodes";
import { ASK_STOP, FLOOR, FOG, GROUND, PAGE_X, questionX, SUN } from "./paper";
import { AnswerPage, Gates, QuestionSlip, Slips } from "./Pipeline";

type Stop = { at: [number, number, number]; look: [number, number, number]; side: number; tall?: { at: [number, number, number]; look?: [number, number, number] } };

/**
 * One camera position per section of the page. `side` moves the subject sideways to where the text is not:
 * 1 is right, -1 is left. `tall` is the framing for upright screens, where the text sits below instead.
 */
const X = { receipts: -46, lake: 66, orders: 98, wave: 130, plane: 160 };
const STOPS: Stop[] = [
  { at: [-6.5, 2.6, 14.5], look: [2.6, 0.5, 0], side: 1, tall: { at: [-14, 3.4, 13], look: [1.4, 0.1, 0] } },
  { at: [X.receipts + 1, 0.8, 16], look: [X.receipts - 0.15, -0.35, 0], side: 1, tall: { at: [X.receipts + 0.8, 0, 20.5], look: [X.receipts - 0.05, -1.4, 0] } },
  { at: [9.5, 2.4, 16], look: [15.4, 0, 0], side: 1, tall: { at: [8, 2.6, 19], look: [13, 0.3, 0] } },
  { at: [PAGE_X - 0.4, 0.9, 8.6], look: [PAGE_X, 0.45, 0], side: -1, tall: { at: [PAGE_X - 0.4, 0.8, 19] } },
  { at: [X.lake - 9.5, 2.9, 21.5], look: [X.lake - 1.2, -1.5, 0], side: 1, tall: { at: [X.lake - 17, 4.4, 17], look: [X.lake - 1.4, -1.6, 0] } },
  { at: [X.orders + 5, 2.4, 14], look: [X.orders, -1.4, 0], side: -1, tall: { at: [X.orders + 9, 3.2, 22] } },
  { at: [X.wave - 3, 1.6, 15.5], look: [X.wave + 0.8, -0.8, 0], side: 1, tall: { at: [X.wave - 7, 2.4, 23], look: [X.wave + 0.3, -1, 0] } },
  { at: [X.wave + 13, 2, 14], look: [X.wave + 14, 0, 0], side: 0 },
  { at: [X.plane, 0.8, 11], look: [X.plane, 0.4, 0], side: 1, tall: { at: [X.plane, 0.8, 19] } },
];

function Rig() {
  const { camera, size } = useThree();
  const tall = size.width < 960;
  const state = useRef({ p: useScene.getState().progress, side: 1, follow: 0, px: 0, py: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const [path, target] = useMemo(() => {
    const v = (a: [number, number, number]) => new THREE.Vector3(...a);
    return [
      new THREE.CatmullRomCurve3(STOPS.map((s) => v((tall && s.tall?.at) || s.at)), false, "catmullrom", 0.35),
      new THREE.CatmullRomCurve3(STOPS.map((s) => v((tall && s.tall?.look) || s.look)), false, "catmullrom", 0.35),
    ];
  }, [tall]);
  const spot = useMemo(() => new THREE.Vector3(), []);
  const eye = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const move = (e: PointerEvent) => {
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = state.current;
    const { progress, travel, outcome } = useScene.getState(); // no React re-render
    // Far jumps (a menu link) go straight there instead of racing past everything.
    if (Math.abs(progress - s.p) > 1.6) s.p = progress - Math.sign(progress - s.p) * 0.4;
    easing.damp(s, "p", progress, 0.22, dt);

    const last = STOPS.length - 1;
    const u = THREE.MathUtils.clamp(s.p / last, 0, 1);
    path.getPoint(u, eye);
    target.getPoint(u, spot);

    // While a question is under way the camera walks beside it. Scrolling away lets go.
    const here = THREE.MathUtils.clamp(1.6 - Math.abs(s.p - ASK_STOP) * 2.4, 0, 1);
    easing.damp(s, "follow", travel > 0 || outcome ? here : 0, 0.5, dt);
    if (s.follow > 0.001) {
      const x = travel > 0 && travel < 1 ? questionX(travel) : PAGE_X;
      const near = THREE.MathUtils.smoothstep(x, 27, PAGE_X);
      eye.lerp(new THREE.Vector3(x - 1.2, 1.5 - near * 0.7, (tall ? 19 : 14) - near * (tall ? 0 : 5.4)), s.follow);
      spot.lerp(new THREE.Vector3(x + 0.6 - near * 0.4, 0.75 - near * 0.3, 0), s.follow);
    }

    easing.damp(s, "px", pointer.current.x, 0.4, dt);
    easing.damp(s, "py", pointer.current.y, 0.4, dt);
    camera.position.set(eye.x + s.px * 1.1, Math.max(FLOOR + 0.6, eye.y - s.py * 0.7), eye.z);
    camera.lookAt(spot);

    // Slide the whole picture to the free part of the screen.
    const a = Math.min(last, Math.floor(s.p));
    const b = Math.min(last, a + 1);
    s.side = THREE.MathUtils.lerp(STOPS[a].side, STOPS[b].side, THREE.MathUtils.smoothstep(s.p - a, 0, 1));
    const cam = camera as THREE.PerspectiveCamera;
    const { width: w, height: h } = size;
    // tools/stills.mjs sets data-still to photograph the scene with the subject in the middle.
    const still = document.documentElement.dataset.still === "centre";
    cam.setViewOffset(w, h, tall || still ? 0 : -s.side * w * 0.23, tall && !still ? h * 0.2 : 0, w, h);
  });
  return null;
}

/** A pale floor that fades into the background, ruled like a ledger. */
function Floor() {
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uGround: { value: new THREE.Color(GROUND) } },
    vertexShader: "varying vec3 w; void main() { vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: /* glsl */ `
      varying vec3 w; uniform vec3 uGround;
      float rule(float v) { float d = abs(fract(v) - 0.5); float f = fwidth(v); return smoothstep(0.5 - f * 1.4, 0.5, d) * min(1.0, 0.05 / f); }
      void main() {
        float far = smoothstep(${FOG[0].toFixed(1)}, ${(FOG[1] - 8).toFixed(1)}, distance(w, cameraPosition));
        float l = max(rule(w.z / 1.6), rule(w.x / 6.0) * 0.6);
        vec3 c = mix(uGround * 0.93, vec3(0.45, 0.54, 0.74), l * 0.45);
        gl_FragColor = vec4(mix(c, uGround, far), 1.0);
        #include <colorspace_fragment>
      }`,
  }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[46, FLOOR, -10]} material={material}>
      <planeGeometry args={[342, 90]} />
    </mesh>
  );
}

/** Tells the page the scene is ready once a few frames have been drawn, and when the driver lets go of it. */
function Report({ onFail }: { onFail: () => void }) {
  const gl = useThree((s) => s.gl);
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 4 && useScene.getState().mode === "loading") useScene.setState({ mode: "live" });
  });
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onFail);
    return () => canvas.removeEventListener("webglcontextlost", onFail);
  }, [gl, onFail]);
  return null;
}

export default function Scene({ active, onFail }: { active: boolean; onFail: () => void }) {
  const [phone] = useState(() => window.innerWidth < 960 || window.matchMedia("(pointer: coarse)").matches);
  const cap = Math.min(window.devicePixelRatio, phone ? 1.5 : 2);
  const full = phone ? 760 : 1900;
  const [quality, setQuality] = useState(1);
  const covered = useScene((s) => s.covered);

  return (
    <Canvas flat dpr={Math.max(0.75, cap * quality)} frameloop={active && !covered ? "always" : "never"}
      camera={{ fov: 38, near: 0.5, far: 75 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
      <color attach="background" args={[GROUND]} />
      <fog attach="fog" args={[GROUND, ...FOG]} />
      <hemisphereLight args={["#ffffff", "#b9c4dc", 2.1]} />
      <directionalLight position={SUN.clone().multiplyScalar(20)} intensity={1.7} />
      <PerformanceMonitor bounds={() => [40, 58]} flipflops={3}
        onDecline={() => setQuality((q) => Math.max(0.5, q - 0.17))}
        onIncline={() => setQuality((q) => Math.min(1, q + 0.17))} />
      <Rig />
      <Floor />
      <Slips count={Math.round(270 + (full - 270) * quality)} />
      <Gates />
      <QuestionSlip />
      <AnswerPage />
      <Receipts x={X.receipts} />
      <Lakehouse x={X.lake} />
      <Orders x={X.orders} />
      <ClearWave x={X.wave} />
      <PaperPlane x={X.plane} />
      <Report onFail={onFail} />
    </Canvas>
  );
}
