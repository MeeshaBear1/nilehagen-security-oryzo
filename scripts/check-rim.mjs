// check-rim.mjs: every seal's rim is closed and faces outward, so the room can never show through the seal edge-on.
// Run by npm run check. Reads the rim meshes (lower body, knurl band, upper body) of every seal in media/seal/*.glb and
// casts a horizontal ray at the seal's axis from 720 directions at 48 heights through the thickness. Each ray must hit
// the rim, and the first surface it meets must face the ray. A gap leaves a ray unhit; a band wound inward is culled by
// the renderer and shows the room behind it, and here its first hit faces away. Exit 1 names the seal, the mesh and
// how many rays failed. The files are compressed with EXT_meshopt_compression (scripts/seal/seal.py), so each buffer view
// is decoded with the same decoder the page uses. Given files as arguments it reads those instead (a fixture).
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

await MeshoptDecoder.ready;
const T = 0.3; // seal thickness, as in scripts/seal/seal.py
const AZ = 720, HEIGHTS = 48;
const fails = [];

function rimTriangles(file) {
  const b = readFileSync(file), n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + n).toString('utf8')), bin = b.subarray(28 + n);
  // A buffer view's bytes: as stored, or decompressed from the extension's own range of the binary chunk.
  const bytes = (bv) => {
    const m = bv.extensions?.EXT_meshopt_compression;
    if (!m) return bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength);
    const out = new Uint8Array(m.count * m.byteStride);
    MeshoptDecoder.decodeGltfBuffer(out, m.count, m.byteStride, bin.subarray(m.byteOffset ?? 0, (m.byteOffset ?? 0) + m.byteLength), m.mode, m.filter ?? 'NONE');
    return Buffer.from(out.buffer, out.byteOffset, out.byteLength);
  };
  const view = (a) => { const acc = j.accessors[a], bv = j.bufferViews[acc.bufferView]; return { acc, data: bytes(bv), off: acc.byteOffset ?? 0, stride: bv.byteStride ?? bv.extensions?.EXT_meshopt_compression?.byteStride }; };
  const seals = new Map();
  for (const node of j.nodes) {
    const m = /^(seal-\d)-(lower|upper|knurl)$/.exec(node.name ?? '');
    if (!m) continue;
    if (node.translation || node.rotation || node.scale || node.matrix) fails.push(`${file} ${node.name}: carries its own transform; the check reads seal-local positions`);
    const prim = j.meshes[node.mesh].primitives[0];
    const p = view(prim.attributes.POSITION), ix = view(prim.indices);
    const P = (i) => { const o = p.off + i * (p.stride ?? 12); return [p.data.readFloatLE(o), p.data.readFloatLE(o + 4), p.data.readFloatLE(o + 8)]; };
    const I = ix.acc.componentType === 5125 ? (k) => ix.data.readUInt32LE(ix.off + k * 4) : (k) => ix.data.readUInt16LE(ix.off + k * 2);
    const tris = seals.get(m[1]) ?? [];
    for (let k = 0; k < ix.acc.count; k += 3) tris.push({ mesh: m[2], a: P(I(k)), b: P(I(k + 1)), c: P(I(k + 2)) });
    seals.set(m[1], tris);
  }
  return seals;
}

const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const ang = (v) => (Math.atan2(v[0], v[2]) + 2 * Math.PI) % (2 * Math.PI);

function check(name, tris) {
  // Bucket triangles by azimuth, so each ray tests only its neighbours. Triangles near the axis (the bottom face) are
  // never met by a horizontal ray inside the thickness.
  const bins = Array.from({ length: AZ }, () => []);
  for (const t of tris) {
    const r = [t.a, t.b, t.c].map((v) => Math.hypot(v[0], v[2]));
    if (Math.max(...r) < 0.5) continue;
    const as = [t.a, t.b, t.c].map(ang).sort((x, y) => x - y);
    let lo = as[0], hi = as[2];
    if (hi - lo > Math.PI) { lo = as[2]; hi = as[0] + 2 * Math.PI; } // spans the seam
    for (let k = Math.floor(lo / (2 * Math.PI) * AZ) - 1; k <= Math.ceil(hi / (2 * Math.PI) * AZ) + 1; k++) bins[((k % AZ) + AZ) % AZ].push(t);
  }
  const bad = { open: 0, inverted: new Map() };
  for (let k = 0; k < AZ; k++) {
    const phi = (k + 0.5) / AZ * 2 * Math.PI, d = [-Math.sin(phi), 0, -Math.cos(phi)];
    for (let h = 0; h < HEIGHTS; h++) {
      const y = 0.004 + (T - 0.008) * h / (HEIGHTS - 1), o = [2 * Math.sin(phi), y, 2 * Math.cos(phi)];
      let best = null;
      for (const t of bins[k]) {
        // Moller-Trumbore, both sides.
        const e1 = sub(t.b, t.a), e2 = sub(t.c, t.a), pv = cross(d, e2), det = dot(e1, pv);
        if (Math.abs(det) < 1e-12) continue;
        const tv = sub(o, t.a), u = dot(tv, pv) / det;
        if (u < -1e-7 || u > 1 + 1e-7) continue;
        const qv = cross(tv, e1), v = dot(d, qv) / det;
        if (v < -1e-7 || u + v > 1 + 1e-7) continue;
        const dist = dot(e2, qv) / det;
        if (dist > 1e-6 && (!best || dist < best.dist)) best = { dist, t, facing: dot(cross(e1, e2), d) < 0 };
      }
      if (!best) bad.open++;
      else if (!best.facing) bad.inverted.set(best.t.mesh, (bad.inverted.get(best.t.mesh) ?? 0) + 1);
    }
  }
  const rays = AZ * HEIGHTS;
  if (bad.open) fails.push(`${name}: ${bad.open} of ${rays} rays pass through the rim without meeting it (the rim is open)`);
  for (const [mesh, count] of bad.inverted) fails.push(`${name}: ${count} of ${rays} rays meet the ${mesh} from inside first (it is wound inward, so the renderer culls it and the room shows through)`);
  return rays;
}

let checked = 0, rays = 0;
const given = process.argv.slice(2);
const files = given.length ? given : ['media/seal/seal.glb', 'media/seal/chain.glb'].map((f) => new URL(`../${f}`, import.meta.url));
for (const file of files) {
  for (const [name, tris] of rimTriangles(file)) { rays = check(name, tris); checked++; }
}
if (!given.length && checked < 4) fails.push(`expected the rims of seals 1 to 4, read ${checked}`);
if (fails.length) { for (const f of fails) console.error('FAIL', f); process.exit(1); }
console.log(`PASS ${given.length ? `${checked} rim(s) in ${given.join(', ')}` : 'seals 1 to 4'}: every one of ${rays} rays through the thickness meets the rim from outside first`);
