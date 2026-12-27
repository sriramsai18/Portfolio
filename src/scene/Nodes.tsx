import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { drawn, FLOOR, random, slipMaterial } from "./paper";

const dummy = new THREE.Object3D();
const colour = new THREE.Color();

/** Skips drawing anything the camera is nowhere near. */
export function Near({ x, reach = 27, children }: { x: number; reach?: number; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera);
  useFrame(() => { group.current!.visible = Math.abs(camera.position.x - x) < reach; });
  return <group ref={group} position-x={x}>{children}</group>;
}

function Label({ text, at, width = 2, tint = "#121a2e" }: { text: string; at: [number, number, number]; width?: number; tint?: string }) {
  const map = useMemo(() => drawn(512, 128, (c, f) => {
    c.fillStyle = tint;
    c.font = `800 84px ${f.display}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 256, 68);
  }), [text, tint]);
  return (
    <mesh position={at}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  );
}

function Shade({ w, d, at, strength = 0.3 }: { w: number; d: number; at: [number, number]; strength?: number }) {
  const map = useMemo(() => drawn(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, "rgba(18,26,46,1)");
    g.addColorStop(0.45, "rgba(18,26,46,0.55)");
    g.addColorStop(1, "rgba(18,26,46,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[at[0], FLOOR + 0.03, at[1]]} renderOrder={1}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={map} transparent opacity={strength} depthWrite={false} />
    </mesh>
  );
}

/** Slips moved one by one from here, for the small flows. */
function MovingSlips({ count, place }: { count: number; place: (i: number, t: number, o: THREE.Object3D, c: THREE.Color) => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const [geometry, paper, shadow] = useMemo(
    () => [new THREE.PlaneGeometry(1, 0.66, 4, 1), slipMaterial(), slipMaterial({ shadow: true })], [],
  );
  const shade = useRef<THREE.InstancedMesh>(null);
  useEffect(() => () => { geometry.dispose(); paper.dispose(); shadow.dispose(); }, [geometry, paper, shadow]);
  useFrame(({ clock }) => {
    const m = mesh.current!;
    if (!m.parent?.visible) return;
    for (let i = 0; i < count; i++) {
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      colour.set("#ffffff");
      place(i, clock.elapsedTime, dummy, colour);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, colour);
      shade.current!.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
    shade.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={mesh} args={[geometry, paper, count]} frustumCulled={false} />
      <instancedMesh ref={shade} args={[geometry, shadow, count]} frustumCulled={false} renderOrder={1} />
    </>
  );
}

// ------------------------------------------------------------------ Travel lakehouse
const PILES = [
  { name: "Landing", x: -6.2, sheets: 34, mess: 1, tint: "#ffffff" },
  { name: "Bronze", x: -2.4, sheets: 34, mess: 0.45, tint: "#c98a58" },
  { name: "Silver", x: 1.4, sheets: 28, mess: 0.12, tint: "#b4bdcd" },
  { name: "Gold", x: 5.2, sheets: 22, mess: 0, tint: "#e3b23c" },
];
const SHEET = 0.075;
const TOP = FLOOR + 1.15;

export function Lakehouse({ x }: { x: number }) {
  const total = PILES.reduce((n, p) => n + p.sheets, 0);
  const sheets = useRef<THREE.InstancedMesh>(null);
  const tables = useMemo(() => mergeGeometries([
    ...PILES.map((p) => new THREE.BoxGeometry(2.9, 0.14, 2.3).translate(p.x, TOP - 0.07, 0)),
    ...PILES.flatMap((p) => [-1.25, 1.25].flatMap((dx) => [-0.95, 0.95].map((dz) => new THREE.BoxGeometry(0.1, 1.1, 0.1).translate(p.x + dx, TOP - 0.6, dz)))),
  ])!, []);

  useEffect(() => {
    const r = random(5);
    let n = 0;
    for (const p of PILES) {
      for (let i = 0; i < p.sheets; i++) {
        dummy.position.set(p.x + (r() - 0.5) * 0.7 * p.mess, TOP + SHEET * (i + 0.5), (r() - 0.5) * 0.6 * p.mess);
        dummy.rotation.set((r() - 0.5) * 0.05 * p.mess, (r() - 0.5) * 1.5 * p.mess, (r() - 0.5) * 0.05 * p.mess);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        sheets.current!.setMatrixAt(n, dummy.matrix);
        sheets.current!.setColorAt(n, colour.set(p.tint).multiplyScalar(0.93 + r() * 0.07));
        n++;
      }
    }
    sheets.current!.instanceMatrix.needsUpdate = true;
    sheets.current!.instanceColor!.needsUpdate = true;
  }, []);

  const place = (i: number, t: number, o: THREE.Object3D, c: THREE.Color) => {
    const hop = i % 3;
    const s = (t * 0.17 + i * 0.137) % 1;
    const from = PILES[hop];
    const to = PILES[hop + 1];
    const rejected = hop === 1 && i % 6 === 1; // Silver sets bad rows aside
    const y0 = TOP + from.sheets * SHEET + 0.05;
    const y1 = rejected ? FLOOR + 0.35 : TOP + to.sheets * SHEET + 0.05;
    const e = s * s * (3 - 2 * s);
    o.position.set(
      from.x + ((rejected ? 1.4 : to.x) - from.x) * e,
      y0 + (y1 - y0) * e + Math.sin(s * Math.PI) * 1.7,
      rejected ? e * 3.1 : Math.sin(i * 2.4) * 0.25 * (1 - e),
    );
    o.rotation.set(-Math.PI / 2 + Math.sin(s * Math.PI) * 0.7, Math.sin(s * Math.PI) * 0.3, (1 - e) * (i % 5 - 2) * 0.3 * from.mess);
    o.scale.setScalar(1.5 * Math.min(1, s * 12, (1 - s) * 12));
    c.set(rejected ? "#e6a49d" : from.tint).lerp(colour2.set(rejected ? "#e6a49d" : to.tint), e);
  };

  return (
    <Near x={x}>
      <mesh geometry={tables}><meshStandardMaterial color="#2340c9" roughness={0.45} /></mesh>
      <instancedMesh ref={sheets} args={[undefined, undefined, total]} frustumCulled={false}>
        <boxGeometry args={[1.95, SHEET * 0.82, 1.35]} />
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
      <MovingSlips count={24} place={place} />
      <mesh position={[1.4, FLOOR + 0.2, 3.1]}><boxGeometry args={[2.4, 0.4, 1.7]} /><meshStandardMaterial color="#d9867d" roughness={0.8} /></mesh>
      {PILES.map((p) => <Label key={p.name} text={p.name} at={[p.x, TOP - 0.55, 1.2]} width={2} />)}
      <Label text="Quarantine" at={[1.4, FLOOR + 0.2, 3.97]} width={1.9} />
      {PILES.map((p) => <Shade key={p.name} w={5} d={4} at={[p.x - 0.5, -0.4]} />)}
      <Shade w={4} d={3} at={[1.1, 2.9]} />
    </Near>
  );
}
const colour2 = new THREE.Color();

// ------------------------------------------------------------------ Real-time orders
const BARS = 14;
const DROP = 10;

export function Orders({ x }: { x: number }) {
  const bars = useRef<THREE.InstancedMesh>(null);
  const frame = useMemo(() => mergeGeometries([
    new THREE.BoxGeometry(0.34, 0.18, 5).translate(0, 0.35, 1.6), new THREE.BoxGeometry(0.34, 0.18, 5).translate(0, -2.6, 1.6),
    new THREE.BoxGeometry(0.34, 3.1, 0.18).translate(0, -1.12, -0.9), new THREE.BoxGeometry(0.34, 3.1, 0.18).translate(0, -1.12, 4.1),
    new THREE.BoxGeometry(0.2, 1.6, 0.14).translate(0, -3.4, -0.5), new THREE.BoxGeometry(0.2, 1.6, 0.14).translate(0, -3.4, 3.7),
  ])!, []);

  useFrame(({ clock }) => {
    const m = bars.current!;
    if (!m.parent?.visible) return;
    for (let i = 0; i < BARS; i++) {
      const wave = 2.9 + Math.sin(i * 1.7) * 0.4 + Math.sin(clock.elapsedTime * 0.9 + i * 1.3) * 0.22;
      const h = i === DROP ? 1.15 + Math.sin(clock.elapsedTime * 0.9) * 0.08 : wave;
      dummy.position.set(-5.2 + i * 0.8, FLOOR + h / 2, -4);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, colour.set(i === DROP ? "#b3221a" : "#1f9d7a"));
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
  });

  // Three lanes, one per Kafka partition. Every sixth slip is a duplicate that stops at the gate.
  const place = (i: number, t: number, o: THREE.Object3D, c: THREE.Color) => {
    const lane = i % 3;
    const twin = i % 6 === 5;
    const px = ((((twin ? i - 3 : i) * 0.6180339) % 1 + t * 0.11) % 1) * 21 - 10.5 + (twin ? 0.28 : 0);
    const after = Math.max(0, px);
    o.position.set(px, -1.1 + (lane - 1) * -0.95 - (twin ? after * after * 1.6 : 0), lane * 1.45 + 0.15 + (twin ? 0.12 : 0));
    o.rotation.set(-0.1, twin && after ? after * 1.5 : 0.28, 0);
    o.scale.setScalar(0.92 * Math.min(1, (px + 10.5) * 0.6, (10.5 - px) * 0.6) * (twin ? Math.max(0, 1 - after / 1.5) : 1));
    c.set(twin ? "#e6a49d" : "#ffffff");
  };

  return (
    <Near x={x}>
      <mesh geometry={frame}><meshStandardMaterial color="#2340c9" roughness={0.45} /></mesh>
      <instancedMesh ref={bars} args={[undefined, undefined, BARS]} frustumCulled={false}>
        <boxGeometry args={[0.56, 1, 0.56]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <MovingSlips count={66} place={place} />
      <Label text="Drop" at={[-5.2 + DROP * 0.8, FLOOR + 1.6, -3.7]} width={1.7} tint="#b3221a" />
      <Label text="Spark" at={[0.1, 0.78, 4.1]} width={1.9} />
      <Shade w={15} d={3.4} at={[-0.5, -4.4]} />
      <Shade w={5} d={7} at={[-0.4, 1.4]} strength={0.16} />
    </Near>
  );
}

// ------------------------------------------------------------------ The village, folded from paper
const KITES = ["#b3221a", "#0f7a63", "#f2941d", "#2340c9", "#d23f7a", "#f2c230"];

function kiteGeometry() {
  // Four folds with a slight ridge, and a tail of small bows.
  const g = new THREE.BufferGeometry();
  const top = [0, 0.8, 0], left = [-0.62, 0.12, 0], right = [0.62, 0.12, 0], low = [0, -0.9, 0], mid = [0, 0.12, 0.13];
  const pos = [top, left, mid, top, mid, right, left, low, mid, mid, low, right].flat();
  for (let i = 0; i < 4; i++) {
    const y = -1.1 - i * 0.28, s = 0.1, dx = Math.sin(i * 1.4) * 0.1;
    pos.push(dx - s, y + s, 0, dx - s, y - s, 0, dx, y, 0, dx + s, y + s, 0, dx, y, 0, dx + s, y - s, 0);
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function houseGeometries() {
  const walls: THREE.BufferGeometry[] = [];
  const roofs: THREE.BufferGeometry[] = [];
  const trees: THREE.BufferGeometry[] = [];
  const r = random(21);
  const put = (g: THREE.BufferGeometry, px: number, pz: number, ry: number) => g.rotateY(ry).translate(px, FLOOR, pz);
  for (let i = 0; i < 26; i++) {
    const row = Math.floor(i / 9);
    const px = -8.4 + (i % 9) * 2.05 + (r() - 0.5) * 0.6;
    const pz = -1.2 - row * 2.6 + (r() - 0.5) * 0.7;
    const w = 1.05 + r() * 0.45, d = 0.9 + r() * 0.3, h = 0.6 + r() * 0.35, ry = (r() - 0.5) * 0.5;
    walls.push(put(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), px, pz, ry));
    const roof = new THREE.CylinderGeometry(0.001, 0.72, 0.5, 4, 1).rotateY(Math.PI / 4).scale(w * 1.16, 1, d * 1.16);
    roofs.push(put(roof.translate(0, h + 0.25, 0), px, pz, ry));
    if (r() > 0.35) trees.push(put(new THREE.IcosahedronGeometry(0.34 + r() * 0.24, 0).scale(1, 1.25, 1).translate(0, 0.75, 0), px + 1, pz + 0.6 + r() * 0.4, r() * 3));
  }
  // the temple tower, in steps
  for (let i = 0; i < 6; i++) {
    const s = 1.7 - i * 0.24;
    walls.push(new THREE.BoxGeometry(s, 0.42, s * 0.72).translate(-2.6, FLOOR + 0.21 + i * 0.44, 1.2));
    roofs.push(new THREE.BoxGeometry(s + 0.12, 0.06, s * 0.72 + 0.12).translate(-2.6, FLOOR + 0.43 + i * 0.44, 1.2));
  }
  roofs.push(new THREE.ConeGeometry(0.16, 0.4, 8).translate(-2.6, FLOOR + 2.85, 1.2));
  return [mergeGeometries(walls)!, mergeGeometries(roofs)!, mergeGeometries(trees)!];
}

export function Village({ x }: { x: number }) {
  const kites = useRef<THREE.InstancedMesh>(null);
  const strings = useRef<THREE.LineSegments>(null);
  const [kite, [walls, roofs, trees], line] = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(12 * 6), 3));
    return [kiteGeometry(), houseGeometries(), g] as const;
  }, []);

  useEffect(() => {
    for (let i = 0; i < 12; i++) kites.current!.setColorAt(i, colour.set(KITES[i % KITES.length]));
    kites.current!.instanceColor!.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    if (!kites.current!.parent?.visible) return;
    const t = clock.elapsedTime;
    const p = line.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < 12; i++) {
      const a = i * 2.399;
      dummy.position.set(
        -7 + ((i * 5) % 12) * 1.28 + Math.sin(t * 0.5 + a) * 0.5,
        0.1 + ((i * 7) % 5) * 0.85 + Math.sin(t * 0.8 + a * 2) * 0.28,
        -2.5 + Math.sin(a) * 3,
      );
      dummy.rotation.set(-0.25, Math.sin(t * 0.6 + a) * 0.45, Math.sin(t * 0.9 + a) * 0.28 - 0.15);
      dummy.scale.setScalar(0.85 + ((i * 3) % 4) * 0.16);
      dummy.updateMatrix();
      kites.current!.setMatrixAt(i, dummy.matrix);
      p.setXYZ(i * 2, dummy.position.x, dummy.position.y, dummy.position.z);
      p.setXYZ(i * 2 + 1, dummy.position.x - 1.6 + (i % 3), FLOOR + 0.8, -1.2 - (i % 3) * 2.6);
    }
    kites.current!.instanceMatrix.needsUpdate = true;
    p.needsUpdate = true;
  });

  return (
    <Near x={x}>
      <mesh geometry={walls}><meshStandardMaterial color="#fffdf7" roughness={0.9} flatShading /></mesh>
      <mesh geometry={roofs}><meshStandardMaterial color="#c9603f" roughness={0.85} flatShading /></mesh>
      <mesh geometry={trees}><meshStandardMaterial color="#3f9a6b" roughness={0.9} flatShading /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR + 0.02, 3.1]}><planeGeometry args={[24, 1.3]} /><meshStandardMaterial color="#7fa9dd" roughness={0.35} /></mesh>
      <instancedMesh ref={kites} args={[kite, undefined, 12]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.75} side={THREE.DoubleSide} flatShading />
      </instancedMesh>
      <lineSegments ref={strings} geometry={line} frustumCulled={false}><lineBasicMaterial color="#121a2e" transparent opacity={0.28} /></lineSegments>
      <Shade w={24} d={12} at={[-0.4, -3.6]} strength={0.2} />
      <Shade w={4} d={3} at={[-3, 0.9]} strength={0.35} />
    </Near>
  );
}

// ------------------------------------------------------------------ Contact: one slip folded into a plane
export function PaperPlane({ x }: { x: number }) {
  const plane = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const nose = [2.2, 0, 0], tail = [-1.6, 0.05, 0], keel = [-1.5, -0.75, 0];
    const l = [-1.7, 0.32, 1.45], r = [-1.7, 0.32, -1.45], li = [-1.6, 0.08, 0.16], ri = [-1.6, 0.08, -0.16];
    g.setAttribute("position", new THREE.Float32BufferAttribute([nose, li, l, nose, r, ri, nose, keel, li, nose, ri, keel, nose, tail, li, nose, ri, tail].flat(), 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    plane.current!.position.set(Math.sin(t * 0.35) * 0.6, 0.6 + Math.sin(t * 0.8) * 0.28, 0);
    plane.current!.rotation.set(Math.sin(t * 0.6) * 0.14 + 0.32, 0.5, 0.2 + Math.sin(t * 0.8 + 0.7) * 0.06);
  });
  return (
    <Near x={x}>
      <group ref={plane} scale={1.35}>
        <mesh geometry={geometry}><meshStandardMaterial color="#ffffff" roughness={0.85} side={THREE.DoubleSide} flatShading /></mesh>
      </group>
      <Shade w={6} d={3} at={[-2, -2]} strength={0.14} />
    </Near>
  );
}
