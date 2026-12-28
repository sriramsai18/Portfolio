import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CLAUSES, STAGES } from "@/lib/questions";
import { useScene } from "@/lib/store";
import { ASK_STOP, drawn, GATE_X, PAGE_X, questionX, random, slipMaterial, wrap } from "./paper";

const KEPT = 270; // ten to a rank

/** Loose slips on their way to one answer. The graphics card moves them, so the number costs little. */
export function Slips({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const [geometry, paper, shadow] = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 0.66, 5, 1);
    const seeds = new Float32Array(2200 * 4);
    const r = random(11);
    for (let i = 0; i < 2200; i++) {
      if (i < KEPT) {
        const rank = Math.floor(i / 10);
        seeds.set([rank / (KEPT / 10), -1, i % 5, Math.floor(i / 5) % 2], i * 4);
      } else {
        seeds.set([r(), r(), r(), r()], i * 4);
      }
    }
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
    return [g, slipMaterial({ flow: true }), slipMaterial({ flow: true, shadow: true })];
  }, []);
  useEffect(() => () => { geometry.dispose(); paper.dispose(); shadow.dispose(); }, [geometry, paper, shadow]);

  useFrame(({ clock }) => {
    paper.uniforms.uTime.value = shadow.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <>
      <instancedMesh ref={mesh} args={[geometry, paper, 2200]} count={count} frustumCulled={false} />
      <instancedMesh args={[geometry, shadow, 2200]} count={count} frustumCulled={false} renderOrder={1} />
    </>
  );
}

const bar = (w: number, h: number, d: number, x: number, y: number, z: number) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.28).translate(x, y, z);

/** A gate the slips pass through. Each one is smaller, because less gets through. */
function gateGeometry(i: number) {
  const [w, h] = [[10.4, 7.6], [7.6, 4.6], [3.1, 5.4], [2.4, 2.4]][i];
  const t = 0.2;
  const parts = [
    bar(0.5, t, w + t, 0, h / 2, 0), bar(0.5, t, w + t, 0, -h / 2, 0),
    bar(0.5, h, t, 0, 0, w / 2), bar(0.5, h, t, 0, 0, -w / 2),
    bar(0.34, 4.2 - h / 2 + 0.2, 0.16, 0, -h / 2 - (4.2 - h / 2) / 2, w / 2 - 0.5),
    bar(0.34, 4.2 - h / 2 + 0.2, 0.16, 0, -h / 2 - (4.2 - h / 2) / 2, -w / 2 + 0.5),
  ];
  // retrieval has ten slots, reranking has five shelves
  if (i === 1) {
    for (let k = -1.5; k <= 1.5; k++) parts.push(bar(0.12, h, 0.05, 0, 0, k * 1.35));
    parts.push(bar(0.12, 0.05, w, 0, 0.15, 0));
  }
  if (i === 2) for (let k = -1.5; k <= 1.5; k++) parts.push(bar(0.3, 0.06, w, 0, k * 0.82 + 0.15, 0));
  return { geometry: mergeGeometries(parts)!, w, h };
}

function Gate({ i }: { i: number }) {
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const { geometry, w, h } = useMemo(() => gateGeometry(i), [i]);
  const label = useMemo(() => drawn(512, 128, (c, f) => {
    c.fillStyle = "#121a2e";
    c.font = `800 92px ${f.display}`;
    c.textBaseline = "middle";
    c.fillText(STAGES[i], 6, 68);
  }), [i]);
  useFrame((_, dt) => {
    const { travel } = useScene.getState();
    const near = travel > 0 && travel < 1 ? Math.max(0, 1 - Math.abs(questionX(travel) - GATE_X[i]) / 2.4) : 0;
    const m = material.current!;
    m.emissiveIntensity += (near * 0.9 - m.emissiveIntensity) * Math.min(1, dt * 6);
  });
  return (
    <group position={[GATE_X[i], 0, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial ref={material} color="#2340c9" roughness={0.42} metalness={0.1} emissive="#4f6bff" emissiveIntensity={0} />
      </mesh>
      <mesh position={[0.3, h / 2 + 0.55, w / 2 - 1.3]} rotation={[0, 0.32, 0]}>
        <planeGeometry args={[2.8, 0.7]} />
        <meshBasicMaterial map={label} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

export function Gates() {
  return <>{GATE_X.map((_, i) => <Gate key={i} i={i} />)}</>;
}

/** The visitor's question, printed on a slip of its own. */
export function QuestionSlip() {
  const mesh = useRef<THREE.Mesh>(null);
  const question = useScene((s) => s.question);
  const texture = useMemo(() => drawn(1024, 420, (c, f) => {
    c.fillStyle = "#b3221a";
    c.fillRect(0, 0, 1024, 420);
    c.fillStyle = "#ffffff";
    c.font = `700 84px ${f.display}`;
    const lines = wrap(c, question, 900);
    lines.forEach((l, i) => c.fillText(l, 62, 240 - (lines.length - 1) * 48 + i * 98));
  }), [question]);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ clock }) => {
    const { travel } = useScene.getState();
    const m = mesh.current!;
    m.visible = Boolean(question) && travel > 0 && travel < 1;
    if (!m.visible) return;
    const size = Math.min(1, travel * 30) * Math.min(1, (1 - travel) * 24);
    m.position.set(questionX(travel), 0.3 + Math.sin(clock.elapsedTime * 1.4) * 0.08, 1.35 * (1 - travel * 0.5));
    m.rotation.set(-0.06, 0.12 + Math.sin(clock.elapsedTime) * 0.05, 0.03);
    m.scale.setScalar(size * (1.25 - travel * 0.35));
  });
  return (
    <mesh ref={mesh} visible={false} renderOrder={3}>
      <planeGeometry args={[2.6, 1.066]} />
      {/* drawn over everything, so the words stay readable behind a gate post */}
      <meshBasicMaterial map={texture} side={THREE.DoubleSide} depthTest={false} transparent />
    </mesh>
  );
}

const PAGE = { w: 1024, h: 1400 };

function drawPage(c: CanvasRenderingContext2D, fonts: { display: string; body: string }, clause: number, colour: string | null) {
  c.fillStyle = "#fffefb";
  c.fillRect(0, 0, PAGE.w, PAGE.h);
  c.fillStyle = "#121a2e";
  c.font = `800 60px ${fonts.display}`;
  c.fillText("Supply agreement", 96, 150);
  c.fillStyle = "#4a5469";
  c.font = `500 30px ${fonts.body}`;
  c.fillText("Made-up example", 96, 200);
  let y = 300;
  CLAUSES.forEach((k, i) => {
    const marked = i === clause && colour;
    c.fillStyle = marked ? colour : "#121a2e";
    c.font = `700 40px ${fonts.display}`;
    c.fillText(`${k.number}  ${k.title}`, 96, y);
    y += 56;
    c.font = `500 38px ${fonts.body}`;
    for (const l of wrap(c, k.text, 830)) {
      if (marked) {
        c.globalAlpha = 0.13;
        c.fillRect(88, y - 38, c.measureText(l).width + 16, 52);
        c.globalAlpha = 1;
      }
      c.fillText(l, 96, y);
      y += 54;
    }
    y += 46;
  });
  c.fillStyle = "#4a5469";
  c.font = `500 30px ${fonts.body}`;
  c.fillText("4", PAGE.w / 2, PAGE.h - 60);
}

/** The page at the end of the line, with the clause that was found. */
export function AnswerPage() {
  const group = useRef<THREE.Group>(null);
  const outcome = useScene((s) => s.outcome);
  // Past the sample questions, in the Redletter section, the page always shows an answer.
  const asked = useScene((s) => s.progress < ASK_STOP + 0.6 && Boolean(s.question));
  const picked = useScene((s) => s.clause);
  const clause = asked ? picked : 2;
  const colour = !asked || outcome === "answer" ? "#b3221a" : outcome === "unsure" ? "#8a5c00" : null;
  const texture = useMemo(() => drawn(PAGE.w, PAGE.h, (c, f) => drawPage(c, f, clause, colour)), [clause, colour]);
  useEffect(() => () => texture.dispose(), [texture]);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(3.5, 3.5 * (PAGE.h / PAGE.w), 24, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 1.75;
      const v = p.getY(i) / 2.39;
      p.setZ(i, 0.16 * u * u + 0.5 * Math.max(0, u + v - 1.45) ** 2);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(({ clock }) => {
    group.current!.position.y = 0.45 + Math.sin(clock.elapsedTime * 0.6) * 0.06;
    group.current!.rotation.y = -0.16 + Math.sin(clock.elapsedTime * 0.4) * 0.03;
  });
  return (
    <group ref={group} position={[PAGE_X, 0.45, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.24} roughness={0.9} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#eef0f5" roughness={0.9} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}
