import * as THREE from "three";

export const GROUND = "#e6eaf2";
export const FLOOR = -4.2;
export const FOG: [number, number] = [22, 56];
export const SUN = new THREE.Vector3(0.45, 0.82, 0.42).normalize();

/** The path of the loose slips, start to end, and where each gate stands on it. */
export const LINE = { from: -16, to: 33.5 };
export const GATE_X = [3, 12.5, 22, 31.4];
/** Where the page with the answer hangs. */
export const PAGE_X = 39;
export const questionX = (travel: number) => 1 + travel * 32;
/** Which section of the home page holds the sample questions, counted from 0. */
export const ASK_STOP = 2;

const vertex = /* glsl */ `
  #define TAU 6.2831853
  uniform float uTime;
  attribute vec4 aSeed;   // place along the line, order of keeping, angle, distance from the middle
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying float vSeed;
  varying vec3 vTint;

  mat3 turn(vec3 a) {
    vec3 c = cos(a), s = sin(a);
    return mat3(c.y*c.z, c.y*s.z, -s.y, s.x*s.y*c.z - c.x*s.z, s.x*s.y*s.z + c.x*c.z, s.x*c.y, c.x*s.y*c.z + s.x*s.z, c.x*s.y*s.z - s.x*c.z, c.x*c.y);
  }

  void main() {
    vUv = uv;
    vTint = vec3(1.0);
    vec3 p = position;
    vec3 n = vec3(0.0, 0.0, 1.0);

    #ifdef FLOW
      vSeed = fract(aSeed.x * 7.31 + aSeed.z);
      float x = mix(${LINE.from.toFixed(1)}, ${LINE.to.toFixed(1)}, fract(aSeed.x + uTime * 0.016));
      float ranks = smoothstep(8.5, 12.5, x);
      float five = smoothstep(18.5, 21.5, x);
      float one = smoothstep(28.0, 30.5, x);
      bool kept = aSeed.y < 0.0;                 // retrieval keeps these: aSeed.zw is their place in the ranks
      bool best = kept && aSeed.w > 0.5;         // reranking keeps these

      // loose, tumbling
      float h1 = fract(sin(aSeed.x * 91.7 + aSeed.z * 3.1) * 4373.5);
      float h2 = fract(h1 * 57.31 + aSeed.x * 13.7);
      float angle = h1 * TAU + x * 0.10 + uTime * 0.05;
      float far = (0.5 + 4.6 * sqrt(h2)) * mix(1.0, 0.62, smoothstep(0.0, 11.0, x));
      vec3 at = vec3(x, sin(angle) * far * 0.68 + 0.3 + 0.2 * sin(uTime * 0.7 + h1 * TAU), cos(angle) * far);
      vec3 spin = vec3(h1 * TAU + uTime * (0.25 + h2 * 0.35), h2 * TAU + uTime * 0.22, (h1 - 0.5) * 1.6);
      float size = 0.78 + 0.35 * h2;

      if (kept) {
        vec3 inRank = vec3(x, (aSeed.w - 0.5) * 1.5 + 0.15, (aSeed.z - 2.0) * 1.35);
        vec3 inStack = vec3(x, (2.0 - aSeed.z) * 0.82 + 0.15, 0.0);
        at = mix(at, inRank, ranks);
        if (best) {
          at = mix(at, inStack, five);
          if (abs(aSeed.z - 2.0) > 0.5) size *= 1.0 - one;
        }
        spin = mix(mod(spin + 3.14159, TAU) - 3.14159, vec3(-0.12, 0.62, 0.0), ranks);
        size = mix(size, 1.0, ranks) * (size > 0.0 ? 1.0 : 0.0);
        if (best && abs(aSeed.z - 2.0) > 0.5) size *= 1.0 - one;
        size *= 1.0 - smoothstep(32.6, 33.4, x);
      }
      // what is not kept falls away after its gate
      float d = kept ? (best ? 0.0 : max(0.0, x - 22.0)) : max(0.0, x - 12.0);
      at.y -= d * d * 0.42;
      at.y = max(at.y, ${(FLOOR + 0.06).toFixed(2)});
      size *= 1.0 - smoothstep(3.4, 5.2, d);
      size *= smoothstep(-16.0, -13.0, x);

      p.z += 0.10 * (1.0 - ranks * 0.75) * sin((uv.x - 0.5) * 3.0 + vSeed * 6.0) * sin(uv.x * 3.14159);
      mat3 r = turn(spin);
      vec3 world = r * (p * size) + at;
      n = r * n;
    #else
      vSeed = fract(float(gl_InstanceID) * 0.618034);
      p.z += 0.03 * sin(uv.x * 3.14159);
      #ifdef USE_INSTANCING_COLOR
        vTint = instanceColor;
      #endif
      vec3 world = (modelMatrix * instanceMatrix * vec4(p, 1.0)).xyz;
      n = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * n);
    #endif

    #ifdef SHADOW
      float up = max(0.0, world.y - ${FLOOR.toFixed(2)});
      world.xz -= vec2(${(SUN.x / SUN.y).toFixed(4)}, ${(SUN.z / SUN.y).toFixed(4)}) * up;
      world.y = ${(FLOOR + 0.02).toFixed(2)};
      vTint = vec3(up);
    #endif

    vNormalW = n;
    vWorld = world;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const fragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying float vSeed;
  varying vec3 vTint;
  uniform vec3 uGround;

  float line(float v, float at, float half_) {
    float w = fwidth(v) + 1e-4;
    return smoothstep(half_ + w, half_ - w * 0.2, abs(v - at)) * min(1.0, half_ / w * 1.6);
  }

  void main() {
    float fog = smoothstep(${FOG[0].toFixed(1)}, ${FOG[1].toFixed(1)}, distance(vWorld, cameraPosition));

    #ifdef SHADOW
      vec2 e = min(vUv, 1.0 - vUv);
      float soft = clamp(0.10 + vTint.x * 0.055, 0.1, 0.5);
      float a = smoothstep(0.0, soft, e.x) * smoothstep(0.0, soft, e.y) * 0.20 / (1.0 + vTint.x * 0.28);
      gl_FragColor = vec4(0.05, 0.09, 0.24, a * (1.0 - fog));
    #else
      vec3 n = normalize(vNormalW);
      vec3 view = normalize(cameraPosition - vWorld);
      if (dot(n, view) < 0.0) n = -n;
      float sun = dot(n, vec3(${SUN.toArray().map((v) => v.toFixed(4)).join(", ")}));
      // paper: lit from the front, and glowing a little when the sun is behind it
      float light = min(1.0, 0.80 + 0.26 * max(sun, 0.0) + 0.10 * max(-sun, 0.0) + 0.07 * n.y);
      vec3 paper = vec3(1.0, 0.995, 0.98) * vTint;

      // printed lines: a heading and four lines of text
      float ink = line(vUv.y, 0.80, 0.035) * step(0.10, vUv.x) * step(vUv.x, 0.42 + 0.2 * vSeed) * 0.9;
      for (int i = 0; i < 4; i++) {
        float y = 0.60 - float(i) * 0.13;
        float end = 0.90 - 0.45 * fract(vSeed * (3.7 + float(i) * 1.9)) * step(1.5, mod(float(i) + vSeed * 4.0, 3.0));
        ink += line(vUv.y, y, 0.018) * step(0.10, vUv.x) * step(vUv.x, end) * 0.5;
      }
      vec3 col = mix(paper, vec3(0.07, 0.11, 0.26), ink * 0.72) * light;
      col = mix(col, vec3(0.10, 0.16, 0.42), 0.05);
      col = mix(col, uGround, fog);
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    #endif
  }
`;

export function slipMaterial({ flow = false, shadow = false } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    defines: { ...(flow && { FLOW: "" }), ...(shadow && { SHADOW: "" }) },
    uniforms: { uTime: { value: 0 }, uGround: { value: new THREE.Color(GROUND) } },
    side: THREE.DoubleSide,
    transparent: shadow,
    depthWrite: !shadow,
  });
}

/** Draws on a canvas and hands it over as a texture. Redrawn once the page's fonts have loaded. */
export function drawn(w: number, h: number, draw: (c: CanvasRenderingContext2D, fonts: { display: string; body: string }) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const style = getComputedStyle(document.documentElement);
  const fonts = {
    display: style.getPropertyValue("--font-bricolage") || "sans-serif",
    body: style.getPropertyValue("--font-instrument") || "sans-serif",
  };
  const paint = () => {
    const c = canvas.getContext("2d")!;
    c.clearRect(0, 0, w, h);
    draw(c, fonts);
    texture.needsUpdate = true;
  };
  paint();
  document.fonts.ready.then(paint);
  return texture;
}

export function wrap(c: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width > width && line) { lines.push(line); line = word; } else line = next;
  }
  return [...lines, line];
}

/** The same small numbers every time, so the scene matches its still pictures. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
