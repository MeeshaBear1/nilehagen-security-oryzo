// build-seal.mjs: makes the light and the room the seals sit in, so every asset on the stage can be made again.
//   node scripts/seal/build-seal.mjs [--hdri <studio_small_09_1k.hdr>] [--plate <the 4K mat photograph>]
// Writes:
//   media/seal/env.hdr     Poly Haven's studio_small_09 (CC0), graded neutral, a dark room below the table, halved, for reflections
//   media/seal/blue-noise.png, img/plate-3600.webp, img/desk-room.webp
// The seals themselves (media/seal/seal.glb and chain.glb) are modelled, cut and baked in Blender by scripts/seal/seal.py.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = join(root, 'media', 'seal');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ---- Light: the HDRI, graded to the shaded side of the mat photograph and halved to 512 by 256 ----------------------
// The studio's dim walls are pushed further down, its white cyclorama keeps its own fall-off from bright to dim, and the
// softboxes are taken down to about forty times the wall: polished steel seen face-on then reflects a dark room with a
// graded light in it, not an even grey. The map is graded as the stage turns it (stage.json envRotation), so "below" is
// below the table: there the room is dark walnut and no lamp shines, since the two softboxes that sat there put a warm
// highlight on the seal's lower right, under the photograph's shadow. The mat's green is not in the map at all: the stage
// adds it to what the steel reflects downward while the mat is lit, and takes it away with the mat (scene.js).
const hdri = arg('--hdri', join(root, 'build', 'assets', 'studio_small_09_1k.hdr'));
const ROOM = [0.95, 0.8, 0.66]; // the dark walnut below the table, as a tint; scene.js holds the same three numbers
if (existsSync(hdri)) {
  const b = readFileSync(hdri);
  const src = new HDRLoader().setDataType(THREE.FloatType).parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  // The room is graded neutral, a shade cool, as the shaded side of the photograph is: the warmth is the sun's alone,
  // and the key light carries it. Three.js looks a reflection up at R(-e) applied to the world direction (WebGLMaterials
  // negates the rotation), so a texel's world direction is the inverse of that applied to its own.
  const stage = JSON.parse(readFileSync(join(out, 'stage.json'), 'utf8'));
  const toWorld = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(stage.envRotation ?? [0, 0, 0]).map((d) => -d * Math.PI / 180))).invert();
  const W = src.width / 2, Hh = src.height / 2, warm = [0.97, 0.99, 1.0], px = new Float32Array(W * Hh * 3), dir = new THREE.Vector3();
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const rgb = [0, 1, 2].map((c) => { let s = 0; for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += src.data[((y * 2 + oy) * src.width + x * 2 + ox) * 4 + c]; return s / 4; });
    const L = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    const g = (0.06 + 0.94 * L * L / (L * L + 4)) * 40 / (40 + L); // the dark end expanded, the lamps given a knee
    const phi = ((x + 0.5) / W - 0.5) * 2 * Math.PI, th = (0.5 - (y + 0.5) / Hh) * Math.PI;   // three's equirect: row 0 is up
    dir.set(Math.cos(th) * Math.cos(phi), Math.sin(th), Math.cos(th) * Math.sin(phi)).applyMatrix4(toWorld);
    const below = Math.min(1, Math.max(0, 0.05 - dir.y) / 0.2);   // 0 above the table, 1 a little under it
    const lamp = below ? Math.min(1, 0.6 / Math.max(L, 1e-6)) : 1; // nothing below the table outshines its walls
    for (let c = 0; c < 3; c++) px[(y * W + x) * 3 + c] = rgb[c] * g * warm[c] * (1 - below + below * lamp * 0.5 * ROOM[c]);
  }
  writeFileSync(join(out, 'env.hdr'), rgbe(px, W, Hh));
  console.log(`env.hdr: ${W}x${Hh} from ${hdri}`);
} else console.log(`env.hdr kept: no source at ${hdri}`);

// ---- Blue noise: a 64 by 64 void-and-cluster tile for dithering the dark room's gradient, so it never bands ---------------
{
  const N = 64, n = N * N, sig = 1.9, lut = new Float32Array(n);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = Math.min(x, N - x), dy = Math.min(y, N - y); lut[y * N + x] = Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig)); }
  const on = new Uint8Array(n), E = new Float32Array(n), rank = new Uint16Array(n);
  const splat = (p, s) => { const px = p % N, py = (p / N) | 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) E[y * N + x] += s * lut[((y - py + N) % N) * N + ((x - px + N) % N)]; };
  const pick = (want, best) => { let k = -1, v = best ? -Infinity : Infinity; for (let i = 0; i < n; i++) if (on[i] === want && (best ? E[i] > v : E[i] < v)) { v = E[i]; k = i; } return k; };
  seed = 11;
  const ones = Math.round(n / 10);
  for (let c = 0; c < ones;) { const p = Math.floor(rnd() * n); if (!on[p]) { on[p] = 1; splat(p, 1); c++; } }
  for (;;) { // spread the starting points: move the tightest cluster into the largest void until nothing moves
    const a = pick(1, true); on[a] = 0; splat(a, -1);
    const v = pick(0, false); on[v] = 1; splat(v, 1);
    if (v === a) break;
  }
  const start = on.slice(), Es = E.slice();
  for (let r = ones - 1; r >= 0; r--) { const a = pick(1, true); on[a] = 0; splat(a, -1); rank[a] = r; }
  on.set(start); E.set(Es);
  for (let r = ones; r < n; r++) { const v = pick(0, false); on[v] = 1; splat(v, 1); rank[v] = r; }
  const px = new Uint8Array(n);
  for (let i = 0; i < n; i++) px[i] = Math.round((rank[i] + 0.5) / n * 255);
  await sharp(Buffer.from(px), { raw: { width: N, height: N, channels: 1 } }).png({ compressionLevel: 9 }).toFile(join(out, 'blue-noise.png'));
  console.log('media/seal/blue-noise.png written');
}

// Radiance HDR with run-length scanlines.
function rgbe(px, W, Hh) {
  const parts = [Buffer.from(`#?RADIANCE\n# studio_small_09 by Poly Haven (CC0), graded and halved by scripts/seal/build-seal.mjs\nFORMAT=32-bit_rle_rgbe\n\n-Y ${Hh} +X ${W}\n`, 'latin1')];
  for (let y = 0; y < Hh; y++) {
    const ch = [new Uint8Array(W), new Uint8Array(W), new Uint8Array(W), new Uint8Array(W)];
    for (let x = 0; x < W; x++) {
      const [r, g, b] = [px[(y * W + x) * 3], px[(y * W + x) * 3 + 1], px[(y * W + x) * 3 + 2]], m = Math.max(r, g, b);
      if (m < 1e-32) continue;
      const e = Math.ceil(Math.log2(m) + 1e-9), f = 256 / 2 ** e;
      ch[0][x] = Math.min(255, Math.floor(r * f)); ch[1][x] = Math.min(255, Math.floor(g * f)); ch[2][x] = Math.min(255, Math.floor(b * f)); ch[3][x] = e + 128;
    }
    const line = [2, 2, W >> 8, W & 255];
    for (const c of ch) {
      let x = 0;
      while (x < W) {
        let run = 1; while (x + run < W && run < 127 && c[x + run] === c[x]) run++;
        if (run >= 3) { line.push(128 + run, c[x]); x += run; continue; }
        let n = 1; while (x + n < W && n < 128 && !(x + n + 2 < W && c[x + n] === c[x + n + 1] && c[x + n] === c[x + n + 2])) n++;
        line.push(n, ...c.subarray(x, x + n)); x += n;
      }
    }
    parts.push(Buffer.from(line));
  }
  return Buffer.concat(parts);
}

// ---- The plate: our overhead photograph of the mat on the walnut desk (media/SOURCES.md), sized for the stage --------
// Three 4K finishes all measured p5 10 to 11 against the house floor of 15; the darkest levels are lifted along a toe
// (0 to 9, 11 to 15, nothing above 36 moves), which opens the deepest shade without a scrim over the picture.
const plate = arg('--plate', join(root, 'build', 'assets', 'plate', 'plate-4k-b.jpg'));
if (existsSync(plate)) {
  const PW = 3600, PH = 2700;
  const { data } = await sharp(plate).resize(PW, PH).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i++) { const v = data[i]; if (v < 36) data[i] = Math.round(v + 9 * (1 - v / 36) ** 2); }
  // A shallow focus: sharp where the seal rests (u 0.53, v 0.58), softening toward the frame edges the way a lens
  // focused on the coin would render the far ruler and the desk.
  const soft = await sharp(data, { raw: { width: PW, height: PH, channels: 3 } }).blur(7).raw().toBuffer();
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const d = Math.hypot(x / PW - 0.53, (y / PH - 0.58) * 0.75), t = Math.min(1, Math.max(0, (d - 0.26) / 0.34));
    const w = 0.9 * t * t * (3 - 2 * t), i = (y * PW + x) * 3;
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] + (soft[i + c] - data[i + c]) * w);
  }
  await sharp(data, { raw: { width: PW, height: PH, channels: 3 } }).webp({ quality: 82, effort: 6 }).toFile(join(root, 'img', 'plate-3600.webp'));
  // The room beyond it: the walnut above the mat, stretched and thrown far out of focus, dimmed, with a warm pool where
  // the sun lands behind the seal and every edge at the page ground, so no plane edge shows against the background.
  // The pool and the fall-off are mixed per pixel: an SVG gradient composited by librsvg darkened the edge to 0,2,3,
  // below the page ground, and that seam showed as a horizon line on a phone. Every edge now lands on #00090c exactly.
  const W = 1440, Hh = 1080, strip = Math.round(PH * 0.08), G = [0, 9, 12], POOL = [255, 176, 102];
  const wood = await sharp(data, { raw: { width: PW, height: PH, channels: 3 } }).extract({ left: 0, top: 0, width: PW, height: strip }).png().toBuffer();
  const rm = await sharp(wood).resize(W, Hh, { fit: 'fill' }).blur(30).linear(0.3, 0).modulate({ saturation: 0.8 }).removeAlpha().raw().toBuffer();
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / Hh, i = (y * W + x) * 3;
    const pool = 0.22 * Math.max(0, 1 - Math.hypot((u - 0.38) / 0.36, (v - 0.42) / 0.36));
    const fall = Math.min(1, Math.max(0, (Math.hypot((u - 0.5) / 0.5, (v - 0.48) / 0.5) - 0.36) / 0.6));
    for (let c = 0; c < 3; c++) rm[i + c] = Math.round((rm[i + c] * (1 - pool) + POOL[c] * pool) * (1 - fall) + G[c] * fall);
  }
  await sharp(rm, { raw: { width: W, height: Hh, channels: 3 } }).webp({ quality: 90 }).toFile(join(root, 'img', 'desk-room.webp'));
  console.log(`img/plate-3600.webp and img/desk-room.webp from ${plate}`);
} else console.log(`plate kept: no source at ${plate}`);
