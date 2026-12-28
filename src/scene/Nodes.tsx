import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { drawn, FLOOR, random, slipMaterial } from "./paper";

const dummy = new THREE.Object3D();
const colour = new THREE.Color();

/** Skips drawing anything the camera is nowhere near. */
export function Near({ x, reach = 27, scale = 1, children }: { x: number; reach?: number; scale?: number; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const camera = useThree((s) => s.camera);
  useFrame(() => { group.current!.visible = Math.abs(camera.position.x - x) < reach; });
  return <group ref={group} position={[x, FLOOR * (1 - scale), 0]} scale={scale}>{children}</group>; // stays on the floor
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

// ------------------------------------------------------------------ Receipt VLM
const CYCLE = 8; // seconds for one receipt
const PRINT = { w: 640, h: 1300 };
const RECEIPT = { x: -2.5, w: 3, h: (3 * PRINT.h) / PRINT.w };
const SCAN = { from: 1.2, to: 4.6 };
const CARD = { x: 2.35, top: 1.95, gap: 0.86, w: 3.9, h: 0.68 };

// What the model reads and where it is printed. The shop is made up, and the total is misread on purpose:
// the last step adds up the numbers and asks a person to look.
const FIELDS = [
  { key: "vendor_name", value: "SAMPLE STORE", row: 118, tall: 84 },
  { key: "date", value: "2018-03-23", row: 252, tall: 58 },
  { key: "line_items", value: "2 items", row: 478, tall: 270 },
  { key: "subtotal", value: "12.60", row: 726, tall: 58 },
  { key: "tax", value: "0.76", row: 796, tall: 58 },
  { key: "total", value: "14.36", row: 896, tall: 80 },
];
const rowY = (row: number) => RECEIPT.h * (0.5 - row / PRINT.h);
const readAt = (row: number) => SCAN.from + ((SCAN.to - SCAN.from) * row) / PRINT.h;
const CHECK = readAt(FIELDS[5].row) + 1.3;

function drawReceipt(c: CanvasRenderingContext2D) {
  const { w, h } = PRINT;
  // torn along the top and bottom
  c.beginPath();
  for (let i = 0; i <= 32; i++) c.lineTo((i * w) / 32, i % 2 ? 0 : 16);
  for (let i = 32; i >= 0; i--) c.lineTo((i * w) / 32, i % 2 ? h : h - 16);
  c.fillStyle = "#fffefb";
  c.fill();
  c.fillStyle = "#121a2e";
  const print = (text: string, y: number, x: "left" | "center" | "right" = "left", font = "600 38px") => {
    c.font = `${font} Consolas, Menlo, monospace`;
    c.textAlign = x;
    c.fillText(text, x === "left" ? 48 : x === "right" ? w - 48 : w / 2, y);
  };
  print("SAMPLE STORE", 138, "center", "800 66px");
  print("Made-up receipt", 190, "center", "500 30px");
  print("23/03/2018", 264); print("14:05", 264, "right");
  print("-".repeat(26), 318, "center");
  print("NOTEBOOK A5", 382); print("2 x 4.50", 436); print("9.00", 436, "right");
  print("PEN BLUE", 536); print("3 x 1.20", 590); print("3.60", 590, "right");
  print("-".repeat(26), 660, "center");
  print("Subtotal", 738); print("12.60", 738, "right");
  print("Tax 6%", 808); print("0.76", 808, "right");
  print("TOTAL", 916, "left", "800 58px"); print("13.36", 916, "right", "800 58px");
  print("THANK YOU", 1030, "center");
  const r = random(3);
  for (let x = 110; x < w - 110;) { const bar = 3 + Math.floor(r() * 9); c.fillRect(x, 1080, bar, 120); x += bar + 4 + Math.floor(r() * 8); }
}

function drawCard(c: CanvasRenderingContext2D, fonts: { display: string; body: string }, key: string, value: string) {
  c.fillStyle = "#fffefb";
  c.fillRect(0, 0, 780, 136);
  c.fillStyle = "#4a5469";
  c.font = `500 46px ${fonts.body}`;
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillText(key, 36, 71);
  c.fillStyle = "#121a2e";
  c.font = `700 52px ${fonts.display}`;
  c.textAlign = "right";
  c.fillText(value, 744, 71);
}

/** Receipts wait their turn, a bar reads each one, and every field flies off to its own line of the answer. */
export function Receipts({ x }: { x: number }) {
  const papers = useRef<THREE.InstancedMesh>(null);
  const marks = useRef<THREE.InstancedMesh>(null);
  const cards = useRef<THREE.Group>(null);
  const bar = useRef<THREE.Group>(null);
  const note = useRef<THREE.Group>(null);
  // The answer has to stay readable, so on narrow windows the whole scene shrinks to fit.
  const fit = useThree(({ size }) => (size.width < 960 ? 0.66 : Math.min(1, size.width / size.height / 1.6)));
  const [paper, frame, print, faces, warning, glow] = useMemo(() => {
    const g = new THREE.PlaneGeometry(RECEIPT.w, RECEIPT.h, 12, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / (RECEIPT.w / 2);
      const v = p.getY(i) / (RECEIPT.h / 2);
      p.setZ(i, 0.1 * u * u + 0.9 * Math.max(0, -v - 0.6) ** 2);
    }
    g.computeVertexNormals();
    const post = RECEIPT.w / 2 + 0.32;
    const height = RECEIPT.h / 2 + 0.35 - FLOOR;
    return [
      g,
      mergeGeometries([-post, post].flatMap((px) => [
        new THREE.BoxGeometry(0.18, height, 0.18).translate(px, FLOOR + height / 2, 0),
        new THREE.BoxGeometry(0.5, 0.12, 1.7).translate(px, FLOOR + 0.06, 0),
      ]).concat(new THREE.BoxGeometry(post * 2 + 0.18, 0.18, 0.18).translate(0, FLOOR + height, 0)))!,
      drawn(PRINT.w, PRINT.h, drawReceipt),
      FIELDS.map((f) => drawn(780, 136, (c, fonts) => drawCard(c, fonts, f.key, f.value))),
      drawn(780, 116, (c, fonts) => {
        c.fillStyle = "#8a5c00";
        c.fillRect(0, 0, 780, 116);
        c.fillStyle = "#ffffff";
        c.font = `700 46px ${fonts.display}`;
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.fillText("Check: 12.60 + 0.76 ≠ 14.36", 390, 60);
      }),
      drawn(8, 64, (c) => {
        const fade = c.createLinearGradient(0, 0, 0, 64);
        fade.addColorStop(0, "rgba(79,107,255,0)");
        fade.addColorStop(1, "rgba(79,107,255,0.5)");
        c.fillStyle = fade;
        c.fillRect(0, 0, 8, 64);
      }),
    ] as const;
  }, []);

  useFrame(({ clock }) => {
    const m = papers.current!;
    if (!m.parent?.visible) return;
    const t = clock.elapsedTime;
    // tools/stills.mjs sets data-second to photograph the moment when everything has been read.
    const s = Number(document.documentElement.dataset.second ?? t) % CYCLE;
    const step = THREE.MathUtils.smoothstep;

    // The line moves up one place. The receipt that was read falls away, like every slip that is done with.
    const moved = step(s, 0, 1.1);
    for (let i = 0; i < 6; i++) {
      const place = Math.max(0, i - moved);
      const fall = i === 0 ? moved : 0;
      dummy.position.set(RECEIPT.x - place * 2.1, Math.sin(t * 0.7 + place * 1.3) * 0.05 * Math.min(1, place) - fall * fall * 3.4, -place * 3.2 + fall * 1.4);
      dummy.rotation.set(-fall * 1.3, Math.min(1, place) * 0.3, fall * 0.25);
      dummy.scale.setScalar((1 - step(fall, 0.5, 1)) * (i === 5 ? moved : 1));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;

    const down = THREE.MathUtils.clamp((s - SCAN.from) / (SCAN.to - SCAN.from), 0, 1);
    const reading = step(s, SCAN.from - 0.3, SCAN.from) * (1 - step(s, SCAN.to, SCAN.to + 0.4));
    bar.current!.position.y = RECEIPT.h * (0.5 - down * (1 - step(s, 6.4, 7.6)));
    (bar.current!.children[1] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>).material.opacity = reading;

    const doubt = step(s, CHECK, CHECK + 0.4) * (1 - step(s, 7.3, 7.6));
    FIELDS.forEach((f, i) => {
      const read = readAt(f.row);
      const leave = step(s, 7.2 + i * 0.05, 7.7 + i * 0.05);

      const mark = step(s, read - 0.12, read + 0.3) * (1 - leave);
      dummy.position.set(RECEIPT.x - (RECEIPT.w - 0.3) * 0.5 * (1 - mark), rowY(f.row), 0.13);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(Math.max(0.0001, (RECEIPT.w - 0.3) * mark), (f.tall / PRINT.h) * RECEIPT.h, 1);
      dummy.updateMatrix();
      marks.current!.setMatrixAt(i, dummy.matrix);
      marks.current!.setColorAt(i, colour.set("#4f6bff").lerp(colour2.set("#e0a21b"), i === 5 ? doubt : 0));

      const fly = step(s, read + 0.1, read + 1.15);
      const card = cards.current!.children[i] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
      card.visible = fly > 0 && leave < 1;
      card.position.set(
        THREE.MathUtils.lerp(RECEIPT.x, CARD.x, fly) + leave * leave * 2.5,
        THREE.MathUtils.lerp(rowY(f.row), CARD.top - i * CARD.gap, fly) + Math.sin(t * 0.9 + i * 0.7) * 0.025,
        0.2 + Math.sin(fly * Math.PI) * 1.6,
      );
      card.rotation.set(0, Math.sin(fly * Math.PI) * -0.5, Math.sin(fly * Math.PI) * 0.12);
      card.scale.setScalar((0.55 + 0.45 * fly) * Math.min(1, fly * 6) * (1 - leave));
      card.material.color.set("#ffffff").lerp(colour2.set("#ffdf94"), i === 5 ? doubt : 0);
    });
    marks.current!.instanceMatrix.needsUpdate = true;
    marks.current!.instanceColor!.needsUpdate = true;

    // The warning unfolds from under the total.
    note.current!.visible = doubt > 0;
    note.current!.rotation.x = (1 - doubt) * -1.5;
  });

  return (
    <Near x={x} scale={fit}>
      <mesh geometry={frame} position-x={RECEIPT.x}><meshStandardMaterial color="#2340c9" roughness={0.45} /></mesh>
      <instancedMesh ref={papers} args={[paper, undefined, 6]} frustumCulled={false}>
        <meshStandardMaterial map={print} alphaTest={0.5} emissive="#ffffff" emissiveMap={print} emissiveIntensity={0.24} roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={marks} args={[undefined, undefined, FIELDS.length]} frustumCulled={false} renderOrder={2}>
        <planeGeometry />
        <meshBasicMaterial transparent opacity={0.24} depthWrite={false} />
      </instancedMesh>
      <group ref={bar} position={[RECEIPT.x, 0, 0.3]}>
        <mesh><boxGeometry args={[RECEIPT.w + 0.95, 0.13, 0.2]} /><meshStandardMaterial color="#2340c9" emissive="#4f6bff" emissiveIntensity={0.7} roughness={0.4} /></mesh>
        <mesh position-y={0.55} renderOrder={3}><planeGeometry args={[RECEIPT.w + 0.3, 1]} /><meshBasicMaterial map={glow} transparent depthWrite={false} /></mesh>
      </group>
      <group ref={cards}>
        {FIELDS.map((f, i) => (
          <mesh key={f.key} visible={false}><planeGeometry args={[CARD.w, CARD.h]} /><meshBasicMaterial map={faces[i]} side={THREE.DoubleSide} /></mesh>
        ))}
      </group>
      <group ref={note} visible={false} position={[CARD.x, CARD.top - 5 * CARD.gap - CARD.h / 2 + 0.03, 0.18]}>
        <mesh position-y={-0.29}><planeGeometry args={[CARD.w, 0.58]} /><meshBasicMaterial map={warning} side={THREE.DoubleSide} /></mesh>
      </group>
      <Label text="JSON" at={[CARD.x, CARD.top + 0.85, 0.2]} width={2.2} />
      <Shade w={6} d={3} at={[RECEIPT.x - 0.4, -0.4]} />
      <Shade w={6} d={2.4} at={[CARD.x - 0.4, -0.3]} strength={0.2} />
    </Near>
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

// ------------------------------------------------------------------ ClearWave: a recording passes a gate that keeps the noise
const SAMPLES = 92;
const REACH = 11.5;
const WAVE_Y = -0.55;
const VOICE = Array.from({ length: SAMPLES }, (_, i) => {
  const a = (i / SAMPLES) * Math.PI * 2;
  const word = Math.max(0, Math.sin(a * 7 + Math.sin(a * 2) * 1.3)) ** 0.6;
  return 0.14 + word * (1.3 + 1.9 * Math.abs(Math.sin(i * 1.9)));
});

export function ClearWave({ x }: { x: number }) {
  const voice = useRef<THREE.InstancedMesh>(null);
  const noise = useRef<THREE.InstancedMesh>(null);
  const gate = useMemo(() => {
    const [w, h, t] = [3.4, 5.8, 0.2];
    const legs = WAVE_Y - h / 2 - FLOOR;
    return mergeGeometries([
      new THREE.BoxGeometry(0.42, t, w + t).translate(0, WAVE_Y + h / 2, 0), new THREE.BoxGeometry(0.42, t, w + t).translate(0, WAVE_Y - h / 2, 0),
      ...[-w / 2, w / 2].flatMap((z) => [
        new THREE.BoxGeometry(0.42, h, t).translate(0, WAVE_Y, z),
        new THREE.BoxGeometry(0.28, legs, 0.16).translate(0, FLOOR + legs / 2, z * 0.8),
      ]),
      // the mesh that stops the noise
      ...[-1.2, -0.8, 0.8, 1.2].map((z) => new THREE.BoxGeometry(0.08, h, 0.04).translate(0, WAVE_Y, z)),
      ...[-2.2, 2.2].map((y) => new THREE.BoxGeometry(0.08, 0.04, w).translate(0, WAVE_Y + y, 0)),
    ])!;
  }, []);

  useFrame(({ clock }) => {
    const m = voice.current!;
    if (!m.parent?.visible) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < SAMPLES; i++) {
      const px = ((i / SAMPLES + t * 0.045) % 1) * REACH * 2 - REACH;
      const edge = Math.min(1, (REACH - Math.abs(px)) * 0.8);
      const clean = THREE.MathUtils.smoothstep(px, -0.15, 0.3);
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(px, WAVE_Y, 0);
      dummy.scale.set(1, VOICE[i] * edge, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, colour.set("#7787ab").lerp(colour2.set("#1f9d7a"), clean));

      // Noise sticks out above and below the voice, and fills the pauses.
      const hiss = 0.9 + 1.5 * ((i * 0.618034) % 1) + 0.35 * Math.sin(t * 7 + i * 2.3);
      dummy.position.z = -0.06;
      dummy.scale.set(1, Math.max(0.0001, (VOICE[i] + hiss) * edge * (1 - clean)), 1);
      dummy.updateMatrix();
      noise.current!.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
    noise.current!.instanceMatrix.needsUpdate = true;
  });

  // Scraps of noise drift along with the sound. At the gate they drop.
  const place = (i: number, t: number, o: THREE.Object3D, c: THREE.Color) => {
    const life = (i * 0.618034 + t * 0.05) % 1;
    const drop = Math.max(0, life - 0.82) / 0.18;
    const a = i * 2.399;
    o.position.set(
      drop ? -0.45 - drop * 0.9 : -REACH + (life / 0.82) * (REACH - 0.45),
      Math.max(FLOOR + 0.08, WAVE_Y + Math.sin(a) * 2.5 + Math.sin(t * 0.9 + a) * 0.2 - drop * drop * 7),
      Math.cos(a * 1.7) * 1.35,
    );
    o.rotation.set(a + t * 0.8, a * 1.3 + t * 0.6, a * 0.7);
    o.scale.setScalar((0.3 + 0.22 * ((i * 0.37) % 1)) * Math.min(1, life * 12, (1 - life) * 10));
    c.set("#e6a49d");
  };

  return (
    <Near x={x}>
      <mesh geometry={gate}><meshStandardMaterial color="#2340c9" roughness={0.45} /></mesh>
      <instancedMesh ref={voice} args={[undefined, undefined, SAMPLES]} frustumCulled={false}>
        <boxGeometry args={[0.15, 1, 0.5]} />
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={noise} args={[undefined, undefined, SAMPLES]} frustumCulled={false}>
        <boxGeometry args={[0.1, 1, 0.34]} />
        <meshStandardMaterial color="#d9867d" roughness={0.8} />
      </instancedMesh>
      <MovingSlips count={60} place={place} />
      <Label text="Uploaded" at={[-2.5, FLOOR + 0.55, 1.2]} width={2.2} />
      <Label text="Clean" at={[3.2, FLOOR + 0.55, 1.2]} width={2.2} tint="#14745a" />
      <Shade w={24} d={3} at={[-0.4, -0.4]} strength={0.22} />
      <Shade w={4} d={5} at={[-0.4, -0.3]} strength={0.2} />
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
