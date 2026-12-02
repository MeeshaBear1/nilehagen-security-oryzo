// build-seal.mjs: makes the seals and their light from data, so every asset on the stage can be made again.
//   node scripts/seal/build-seal.mjs [--hdri <path to studio_small_09_1k.hdr>]
// Reads media/seal/record.json (written by scripts/build-record.mjs from js/gate.js) and writes:
//   media/seal/seal.glb    entry 1's seal and its contact shadow (the first screen)
//   media/seal/chain.glb   entries 2 to 4, and entry 3 a second time with its decision rewritten (the tamper)
//   media/seal/env.hdr     Poly Haven's studio_small_09 (CC0), warmed toward the lamp and halved, for reflections
// The body is a three.js LatheGeometry turned from a profile with filleted edges; the face, the knurl and the contact
// shadow are rasterised here (sharp renders the engraving as SVG in Cascadia Mono, SIL OFL), turned into height,
// normal, roughness and anisotropy maps, and written into the GLB by three's GLTFExporter.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = join(root, 'media', 'seal');
const record = JSON.parse(readFileSync(join(out, 'record.json'), 'utf8'));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

// ---- Dimensions (1 unit = 40 mm: an 80 mm seal, 12 mm thick) -------------------------------------------------------
const R = 1, T = 0.3, CH = 0.04, RF = R - CH;       // outer radius, thickness, top chamfer, face radius
const K0 = 0.075, K1 = T - CH - 0.05;              // knurl band, bottom and top
const KN = 132;                                     // knurl pitches around the rim

// ---- Raster helpers ---------------------------------------------------------------------------------------------------
async function gray(svg, w, h = w, blur = 0) {
  let img = sharp(Buffer.from(svg)).resize(w, h);
  if (blur) img = sharp(await img.png().toBuffer()).blur(blur);
  const { data } = await img.removeAlpha().toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const f = new Float32Array(w * h);
  for (let i = 0; i < f.length; i++) f[i] = data[i] / 255;
  return f;
}
const webp = (data, w, h, ch, opt = { quality: 92 }) => sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), { raw: { width: w, height: h, channels: ch } }).webp({ ...opt, effort: 6 }).toBuffer();
const png = (data, w, h, ch) => sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), { raw: { width: w, height: h, channels: ch } }).png({ compressionLevel: 9 }).toBuffer();
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// Height to a tangent-space normal map (glTF convention: +X right, +Y up the image, +Z out).
function normals(h, w, ht, strength) {
  const n = new Uint8Array(w * ht * 3);
  for (let y = 0; y < ht; y++) for (let x = 0; x < w; x++) {
    const xm = (x - 1 + w) % w, xp = (x + 1) % w, ym = Math.max(0, y - 1), yp = Math.min(ht - 1, y + 1);
    const dx = (h[y * w + xp] - h[y * w + xm]) * 0.5 * strength;
    const dy = (h[yp * w + x] - h[ym * w + x]) * 0.5 * strength; // rows run down the image
    const nx = -dx, ny = dy, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * w + x) * 3;
    n[i] = Math.round((nx / l * 0.5 + 0.5) * 255); n[i + 1] = Math.round((ny / l * 0.5 + 0.5) * 255); n[i + 2] = Math.round((nz / l * 0.5 + 0.5) * 255);
  }
  return n;
}

// ---- The face: what is struck into it --------------------------------------------------------------------------------
const WORD = { deny: 'REFUSED', allow: 'ALLOWED', hold: 'HELD', approved: 'APPROVED', rejected: 'REJECTED' };
function ring(text, cx, cy, r, size, weight, startDeg, spanDeg) {
  // One glyph per character, each turned to face out from the centre, read clockwise from startDeg.
  const step = spanDeg / text.length;
  return [...text].map((c, i) => {
    const a = (startDeg + (i + 0.5) * step) * Math.PI / 180;
    const x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
    return `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" transform="rotate(${(startDeg + (i + 0.5) * step).toFixed(3)} ${x.toFixed(2)} ${y.toFixed(2)})" text-anchor="middle" dominant-baseline="central">${c === ' ' ? '&#160;' : c}</text>`;
  }).join('');
}
function faceSVG(entry, S, decision = entry.decision) {
  const c = S / 2, u = c / RF; // px per unit
  const f = (t) => `font-family="Cascadia Mono" fill="white"`;
  const hashR = 0.865 * u, prevR = 0.70 * u;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
<rect width="${S}" height="${S}" fill="black"/>
<g ${f()} font-weight="500" font-size="${(0.074 * u).toFixed(1)}">${ring(entry.hash, c, c, hashR, 0, 500, 14, 332)}</g>
<g ${f()} font-weight="600" font-size="${(0.05 * u).toFixed(1)}" letter-spacing="1">${ring('SHA-256', c, c, hashR, 0, 600, -10, 20)}</g>
<circle cx="${c}" cy="${c}" r="${(0.792 * u).toFixed(1)}" fill="none" stroke="white" stroke-width="${(0.012 * u).toFixed(1)}"/>
<g ${f()} font-weight="400" font-size="${(0.05 * u).toFixed(1)}">${ring(`PREV ${entry.prev}`, c, c, prevR, 0, 400, 4, 352)}</g>
<circle cx="${c}" cy="${c}" r="${(0.608 * u).toFixed(1)}" fill="none" stroke="white" stroke-width="${(0.008 * u).toFixed(1)}"/>
<text x="${c}" y="${(c - 0.33 * u).toFixed(1)}" ${f()} font-weight="600" font-size="${(0.085 * u).toFixed(1)}" text-anchor="middle" letter-spacing="${(0.03 * u).toFixed(1)}">ENTRY</text>
<text x="${c}" y="${(c + 0.155 * u).toFixed(1)}" ${f()} font-weight="700" font-size="${(0.5 * u).toFixed(1)}" text-anchor="middle">${entry.seq}</text>
<text x="${c}" y="${(c + 0.36 * u).toFixed(1)}" ${f()} font-weight="600" font-size="${(0.09 * u).toFixed(1)}" text-anchor="middle" letter-spacing="${(0.025 * u).toFixed(1)}">${WORD[decision]}</text>
<text x="${c}" y="${(c + 0.47 * u).toFixed(1)}" ${f()} font-weight="400" font-size="${(0.042 * u).toFixed(1)}" text-anchor="middle">${entry.rule}</text>
</svg>`;
}

// Handling scratches: short faint arcs and strokes in random directions, as a steel part collects in a drawer.
function scratchSVG(S, n) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="${S}" height="${S}" fill="black"/>`;
  for (let i = 0; i < n; i++) {
    const x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI * 2, L = S * (0.02 + rnd() * rnd() * 0.18), bend = (rnd() - 0.5) * L * 0.3;
    const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L, mx = (x + x2) / 2 - Math.sin(a) * bend, my = (y + y2) / 2 + Math.cos(a) * bend;
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="rgb(${Math.round(90 + rnd() * 165)},0,0)" stroke-width="${(S / 2048 * (0.5 + rnd() * 0.9)).toFixed(2)}" fill="none" stroke-linecap="round"/>`;
  }
  return s + '</svg>';
}

// One face tile: height (engraving, face-turning rings, scratches) to normal, roughness, colour and anisotropy.
async function faceMaps(entry, S, decision) {
  const cut = await gray(faceSVG(entry, S, decision), S, S, S / 1600); // the cutter leaves a sloped wall
  const sc = await gray(scratchSVG(S, Math.round(S / 9)), S, S);
  const h = new Float32Array(S * S), rough = new Uint8Array(S * S * 3), col = new Uint8Array(S * S * 3), an = new Uint8Array(S * S * 3);
  const c = S / 2, pitch = S / 680; // a 0.12 mm feed, about three pixels at 2048
  const chatter = Array.from({ length: 9 }, () => [rnd() * 40 + 6, rnd() * Math.PI * 2, rnd() * 0.5]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = x - c + 0.5, dy = y - c + 0.5, r = Math.hypot(dx, dy), rho = r / c;
    const th = Math.atan2(dy, dx);
    let band = 0; for (const [f, ph, a] of chatter) band += a * Math.sin(rho * f + ph);
    const rings = Math.sin(2 * Math.PI * r / pitch + 0.6 * Math.sin(th * 3 + rho * 9)) * (0.5 + 0.25 * band);
    const k = Math.min(1, cut[i] * 1.15);
    h[i] = -2.6 * k + 0.14 * rings * (1 - k) - 0.5 * sc[i] * (1 - k);
    // Roughness (G) and metal (B): turned steel is satin, the cut floor is matte, a fresh scratch is brighter.
    const g = 0.27 + 0.05 * rings + 0.04 * band + 0.25 * k - 0.08 * sc[i] * (1 - k);
    rough[i * 3] = 255; rough[i * 3 + 1] = Math.round(Math.min(1, Math.max(0.05, g)) * 255); rough[i * 3 + 2] = 255;
    // Colour: steel, the cut floor darker where years of handling have left it.
    const base = 196 + 6 * band - 58 * k;
    col[i * 3] = Math.round(base * 0.985); col[i * 3 + 1] = Math.round(base * 0.99); col[i * 3 + 2] = Math.round(base);
    // Anisotropy: along the turning, the circle through this point; weaker in the cuts, none at the centre.
    const tx = -Math.sin(th), ty = Math.cos(th), st = Math.min(1, rho / 0.05) * (1 - 0.7 * k);
    an[i * 3] = Math.round((tx * 0.5 + 0.5) * 255); an[i * 3 + 1] = Math.round((-ty * 0.5 + 0.5) * 255); an[i * 3 + 2] = Math.round(st * 255);
  }
  return { normal: normals(h, S, S, 3.2), rough, col, an };
}

// The knurl: one tile of a diamond knurl, repeated KN times round the rim (crests and valleys as height).
async function knurlMaps(W = 128) {
  const H = W, h = new Float32Array(W * H);
  const tri = (t) => Math.abs(((t % 1) + 1) % 1 - 0.5) * 2; // 0 at a valley, 1 at a crest
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H;
    h[y * W + x] = 9 * Math.min(1 - tri(u + v), 1 - tri(u - v)) ** 0.8;
  }
  return { normal: normals(h, W, H, 1.6), W, H };
}

// The contact shadow: dark at the rim's edge on the mat, gone within a few millimetres.
async function contactMap(S = 256) {
  const a = new Uint8Array(S * S * 4), c = S / 2, edge = R / 1.6; // the plane spans 3.2 units
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x - c + 0.5, y - c + 0.5) / c / edge; // 1 at the seal's rim
    const v = r < 1 ? 0.9 : Math.exp(-((r - 1) / 0.035)) * 0.85 + Math.exp(-((r - 1) / 0.22)) * 0.25;
    a[(y * S + x) * 4 + 3] = Math.round(Math.min(1, v) * 255);
  }
  return a;
}

// ---- Textures carried to the exporter as already-encoded files ---------------------------------------------------------
// GLTFExporter draws each image to a canvas and asks it for a file. In Node there is no canvas, so this one hands back
// the file sharp already encoded, and the image's MIME type is set from it after export.
const encoded = new Map();
function tex(bytes, mime, w, h, { srgb = false, repeat = false } = {}) {
  const image = new ImageBitmap(w, h);
  encoded.set(image, { bytes, mime });
  const t = new THREE.Texture(image);
  t.flipY = false;
  t.userData.mimeType = mime;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
globalThis.ImageBitmap = class { constructor(w, h) { this.width = w; this.height = h; } };
globalThis.OffscreenCanvas = class {
  width = 1; height = 1;
  getContext() { const self = this; return { translate() {}, scale() {}, drawImage(img) { self.img = img; }, putImageData() { throw new Error('DataTexture not supported here'); } }; }
  async convertToBlob() { return new Blob([encoded.get(this.img).bytes]); }
};
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); }); }
};

// ---- Geometry ----------------------------------------------------------------------------------------------------------
function fillet(pts, cx, cy, r, a0, a1, n = 6) {
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(new THREE.Vector2(cx + r * Math.cos(a), cy + r * Math.sin(a))); }
}
function bodyGeometries() {
  const f = 0.008, d = Math.PI / 180;
  // Lower body: bottom face (from the centre out), bottom chamfer, the land below the knurl.
  const lo = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(R - 0.035 - f, 0)];
  fillet(lo, R - 0.035 - f, f, f, -90 * d, -45 * d, 4);
  fillet(lo, R - f, 0.035 - f * 0.4, f, -45 * d, 0, 4);
  lo.push(new THREE.Vector2(R, K0 - 0.012), new THREE.Vector2(R - 0.012, K0 - 0.004), new THREE.Vector2(R - 0.012, K0));
  // Upper body: the relief groove above the knurl, the land, the top chamfer and its fillets, ending at the face.
  const up = [new THREE.Vector2(R - 0.012, K1), new THREE.Vector2(R - 0.012, K1 + 0.004), new THREE.Vector2(R, K1 + 0.012), new THREE.Vector2(R, T - CH - f)];
  fillet(up, R - f, T - CH - f, f, 0, 45 * d, 4);
  fillet(up, RF - 0.001, T - f, f, 45 * d, 90 * d, 4);
  up.push(new THREE.Vector2(RF - 0.002, T));
  const lower = new THREE.LatheGeometry(lo, 256), upper = new THREE.LatheGeometry(up, 256);
  // The knurl band: its own lathe, with u counting knurl pitches round the rim and v counting them up the band.
  const band = new THREE.LatheGeometry([new THREE.Vector2(R - 0.004, K0), new THREE.Vector2(R - 0.004, K1)], 512);
  const uv = band.attributes.uv, pos = band.attributes.position, pitch = 2 * Math.PI * R / KN;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * KN, (pos.getY(i) - K0) / pitch);
  return { lower, upper, band };
}
function faceGeometry(tile = null) {
  // A flat disc at the top, planar UVs (u along +x, v along +z, so the image's top row lies toward -z).
  const g = new THREE.CircleGeometry(RF, 256);
  g.rotateX(-Math.PI / 2);
  g.translate(0, T, 0);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    let u = (p.getX(i) / RF + 1) / 2, v = (p.getZ(i) / RF + 1) / 2;
    if (tile) { u = (tile[0] + u) / 2; v = (tile[1] + v) / 2; }
    uv.setXY(i, u, v);
  }
  return g;
}

// ---- Materials ---------------------------------------------------------------------------------------------------------
const steel = new THREE.Color().setRGB(0.56, 0.565, 0.575); // linear: turned carbon steel, faintly cool
function bodyMaterial() {
  return new THREE.MeshPhysicalMaterial({ name: 'turned steel', color: steel, metalness: 1, roughness: 0.3, anisotropy: 0.55 });
}
async function build(name, seals, extra = []) {
  const scene = new THREE.Scene();
  const { lower, upper, band } = bodyGeometries();
  const knurl = await knurlMaps();
  const knurlMat = new THREE.MeshPhysicalMaterial({
    name: 'knurled steel', color: new THREE.Color().setRGB(0.5, 0.505, 0.515), metalness: 1, roughness: 0.4,
    normalMap: tex(await webp(knurl.normal, knurl.W, knurl.H, 3, { lossless: true }), 'image/webp', knurl.W, knurl.H, { repeat: true }),
  });
  const body = bodyMaterial();
  for (const s of seals) {
    const g = new THREE.Group();
    g.name = s.name;
    g.add(Object.assign(new THREE.Mesh(lower, body), { name: `${s.name}-lower` }));
    g.add(Object.assign(new THREE.Mesh(upper, body), { name: `${s.name}-upper` }));
    g.add(Object.assign(new THREE.Mesh(band, knurlMat), { name: `${s.name}-knurl` }));
    for (const fc of s.faces) g.add(Object.assign(new THREE.Mesh(faceGeometry(fc.tile), fc.material), { name: fc.name }));
    scene.add(g);
  }
  for (const m of extra) scene.add(m);
  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(scene, { binary: true, maxTextureSize: 4096 });
  // Set each image's MIME type to the file it really holds (the exporter labels WebP as PNG).
  const buf = Buffer.from(glb), jsonLen = buf.readUInt32LE(12), json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const bin = buf.subarray(20 + jsonLen + 8);
  for (const im of json.images ?? []) {
    const view = json.bufferViews[im.bufferView], head = bin.subarray(view.byteOffset, view.byteOffset + 12);
    im.mimeType = head.subarray(8, 12).toString('latin1') === 'WEBP' ? 'image/webp' : 'image/png';
  }
  json.asset.generator = 'scripts/seal/build-seal.mjs (three.js GLTFExporter r180)';
  let js = Buffer.from(JSON.stringify(json));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12), jh = Buffer.alloc(8);
  jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  const rest = buf.subarray(20 + jsonLen);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + rest.length, 8);
  const file = Buffer.concat([head, jh, js, rest]);
  writeFileSync(join(out, name), file);
  console.log(`${name}: ${(file.length / 1e6).toFixed(2)} MB, ${json.images?.length ?? 0} images, ${json.meshes.length} meshes`);
}

function faceMaterial(name, maps, S, Sa) {
  return Promise.all([
    webp(maps.col, S, S, 3, { quality: 80 }), webp(maps.normal, S, S, 3, { quality: 86, smartSubsample: true }),
    webp(maps.rough, S, S, 3, { quality: 80 }), webp(maps.an, S, S, 3, { quality: 85 }),
  ]).then(([c, n, r, a]) => new THREE.MeshPhysicalMaterial({
    name, color: 0xffffff, metalness: 1, roughness: 1, anisotropy: 0.7,
    map: tex(c, 'image/webp', S, S, { srgb: true }), normalMap: tex(n, 'image/webp', S, S),
    roughnessMap: tex(r, 'image/webp', S, S), metalnessMap: null, anisotropyMap: tex(a, 'image/webp', S, S),
  })).then((m) => { m.metalnessMap = m.roughnessMap; return m; });
}

// Tiles of a 2x2 atlas, each S/2: [maps for tile 0..3] into one set of images.
function atlas(tiles, S) {
  const H = S / 2, outp = { col: new Uint8Array(S * S * 3), normal: new Uint8Array(S * S * 3), rough: new Uint8Array(S * S * 3), an: new Uint8Array(S * S * 3) };
  tiles.forEach((t, k) => {
    const ox = (k % 2) * H, oy = Math.floor(k / 2) * H;
    for (const key of Object.keys(outp)) for (let y = 0; y < H; y++) outp[key].set(t[key].subarray(y * H * 3, (y + 1) * H * 3), ((oy + y) * S + ox) * 3);
  });
  return outp;
}

// ---- Build --------------------------------------------------------------------------------------------------------------
const [e1, e2, e3, e4] = record.entries;
if (!e1 || !e4) throw new Error('media/seal/record.json needs four entries; run node scripts/build-record.mjs first');

const S1 = 2048;
const face1 = await faceMaterial('face, entry 1', await faceMaps(e1, S1), S1);
const contact = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2).translate(0, 0.0015, 0),
  new THREE.MeshBasicMaterial({ name: 'contact shadow', color: 0x000000, transparent: true, depthWrite: false, map: tex(await png(await contactMap(), 256, 256, 4), 'image/png', 256, 256, { srgb: true }) }));
contact.name = 'contact';
await build('seal.glb', [{ name: 'seal-1', faces: [{ name: 'seal-1-face', material: face1 }] }], [contact]);

const SA = 2048, H = SA / 2;
const tiles = [await faceMaps(e2, H), await faceMaps(e3, H), await faceMaps(e4, H), await faceMaps(e3, H, e3.decision === 'allow' ? 'deny' : 'allow')];
const faceA = await faceMaterial('face, entries 2 to 4', atlas(tiles, SA), SA);
await build('chain.glb', [
  { name: 'seal-2', faces: [{ name: 'seal-2-face', material: faceA, tile: [0, 0] }] },
  { name: 'seal-3', faces: [{ name: 'seal-3-face', material: faceA, tile: [1, 0] }, { name: 'seal-3-face-rewritten', material: faceA, tile: [1, 1] }] },
  { name: 'seal-4', faces: [{ name: 'seal-4-face', material: faceA, tile: [0, 1] }] },
]);

// ---- Light: the HDRI, warmed toward the lamp in the mat photograph and halved to 512 by 256 ---------------------------
const hdri = arg('--hdri', join(root, 'build', 'assets', 'studio_small_09_1k.hdr'));
if (existsSync(hdri)) {
  const b = readFileSync(hdri);
  const src = new HDRLoader().setDataType(THREE.FloatType).parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const W = src.width / 2, Hh = src.height / 2, warm = [1.0, 0.95, 0.88], px = new Float32Array(W * Hh * 3);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    let s = 0; for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += src.data[((y * 2 + oy) * src.width + x * 2 + ox) * 4 + c];
    px[(y * W + x) * 3 + c] = s / 4 * warm[c];
  }
  writeFileSync(join(out, 'env.hdr'), rgbe(px, W, Hh));
  console.log(`env.hdr: ${W}x${Hh} from ${hdri}`);
} else console.log(`env.hdr kept: no source at ${hdri}`);

// Radiance HDR with run-length scanlines.
function rgbe(px, W, Hh) {
  const parts = [Buffer.from(`#?RADIANCE\n# studio_small_09 by Poly Haven (CC0), warmed and halved by scripts/seal/build-seal.mjs\nFORMAT=32-bit_rle_rgbe\n\n-Y ${Hh} +X ${W}\n`, 'latin1')];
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

// ---- The room: the same desk, out of focus and dimmed, a warm pool where the lamp falls behind the seal, and every
// edge at the page ground, so the plane never shows an edge against the background --------------------------------------
{
  const W = 1440, Hh = 810;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}"><defs>
    <radialGradient id="g" cx="50%" cy="40%" r="34%"><stop offset="0" stop-color="#ffb066" stop-opacity="0.26"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
    <radialGradient id="v" cx="50%" cy="45%" r="50%"><stop offset="0.3" stop-color="#00090c" stop-opacity="0"/><stop offset="0.96" stop-color="#00090c" stop-opacity="1"/></radialGradient></defs>
    <rect width="${W}" height="${Hh}" fill="url(#g)"/><rect width="${W}" height="${Hh}" fill="url(#v)"/></svg>`;
  await sharp(join(root, 'img', 'desk-2880.webp')).resize(W, Hh).blur(26).linear(0.3, 0).modulate({ saturation: 0.75 })
    .composite([{ input: Buffer.from(svg) }]).webp({ quality: 80 }).toFile(join(root, 'img', 'desk-room.webp'));
  console.log('img/desk-room.webp written');
}
