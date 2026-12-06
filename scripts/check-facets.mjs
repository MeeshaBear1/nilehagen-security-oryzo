// check-facets.mjs: the first screen's seal draws its letters and grooves smooth at the 3x close-up. Reads the cut's top
// outline in seal.glb's face mesh and, on every vertex where the outline curves (turning 0.5 to 40 degrees), the angle it
// turns and the chord's sagitta at the close-up's scale (SCALE device px to the radius). Round 37 cut Cascadia's curves in
// 6 steps a segment, so its zeros turned 15 degrees a corner and the ring of zeros read as octagons at 3x (review 27,
// finding 3); scripts/seal/seal.py now cuts the first screen's seal finer. Fails when any zone turns more than MAX_TURN
// degrees, or its sagitta passes MAX_SAG px, at the 95th percentile. Run by npm run check.
//   node scripts/check-facets.mjs [file.glb [mesh]]   checks another file, so round 37's can be shown failing.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
await MeshoptDecoder.ready;
const b = readFileSync(process.argv[2] ?? 'media/seal/seal.glb'), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString('utf8'));
const bin = b.subarray(20 + n + 8);
const view = (i) => {
  const v = j.bufferViews[i], m = v.extensions?.EXT_meshopt_compression;
  if (!m) return bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
  const out = new Uint8Array(m.count * m.byteStride);
  MeshoptDecoder.decodeGltfBuffer(out, m.count, m.byteStride, bin.subarray(m.byteOffset ?? 0, (m.byteOffset ?? 0) + m.byteLength), m.mode, m.filter);
  return Buffer.from(out.buffer);
};
const acc = (i) => {
  const a = j.accessors[i], v = j.bufferViews[a.bufferView], data = view(a.bufferView);
  const comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const stride = v.byteStride ?? (v.extensions?.EXT_meshopt_compression?.byteStride) ?? comps * ({ 5126: 4, 5125: 4, 5123: 2, 5121: 1 })[a.componentType];
  const out = [];
  for (let k = 0; k < a.count; k++) {
    const o = (a.byteOffset ?? 0) + k * stride, e = [];
    for (let c = 0; c < comps; c++) {
      if (a.componentType === 5126) e.push(data.readFloatLE(o + 4 * c));
      else if (a.componentType === 5125) e.push(data.readUInt32LE(o + 4 * c));
      else if (a.componentType === 5123) e.push(data.readUInt16LE(o + 2 * c));
      else e.push(data[o + c]);
    }
    out.push(comps === 1 ? e[0] : e);
  }
  return out;
};
const meshName = process.argv[3] ?? j.meshes.find((m) => /face/.test(m.name)).name;
const mesh = j.meshes.find((m) => m.name === meshName);
const cutIdx = mesh.primitives.findIndex((p) => j.materials[p.material].name === 'cut steel');
const prim = mesh.primitives[cutIdx];
const P = acc(prim.attributes.POSITION), I = acc(prim.indices);
const top = Math.max(...P.map((p) => p[1]));
const key = (p) => `${p[0].toFixed(6)},${p[2].toFixed(6)}`;
// top edges: both ends at the top height
const ids = new Map(), pts = [];
const id = (p) => { const k = key(p); if (!ids.has(k)) { ids.set(k, pts.length); pts.push([p[0], p[2]]); } return ids.get(k); };
const adj = new Map();
const add = (a, c) => { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(c); };
for (let t = 0; t < I.length; t += 3) {
  const tri = [I[t], I[t + 1], I[t + 2]];
  for (let e = 0; e < 3; e++) {
    const p = P[tri[e]], q = P[tri[(e + 1) % 3]];
    if (Math.abs(p[1] - top) < 1e-5 && Math.abs(q[1] - top) < 1e-5) { const a = id(p), c = id(q); if (a !== c) { add(a, c); add(c, a); } }
  }
}
// turning angle at each vertex with exactly two neighbours
const S = +(process.env.SCALE ?? 800); // device px per unit at the close-up
const rows = [];
for (const [v, ns] of adj) {
  if (ns.size !== 2) continue;
  const [a, c] = [...ns];
  const p = pts[v], A = pts[a], C = pts[c];
  const u = [p[0] - A[0], p[1] - A[1]], w = [C[0] - p[0], C[1] - p[1]];
  const lu = Math.hypot(...u), lw = Math.hypot(...w);
  if (!lu || !lw) continue;
  const ang = Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / lu / lw))) * 180 / Math.PI;
  const r = Math.hypot(p[0], p[1]);
  rows.push({ ang, L: Math.min(lu, lw) * S, Lmax: Math.max(lu, lw) * S, r });
}
// a curve vertex turns less than 40 degrees; its facet shows as a corner with sagitta L * theta / 4
const curve = rows.filter((x) => x.ang > 0.5 && x.ang < 40);
const sag = curve.map((x) => x.Lmax * (x.ang * Math.PI / 180) / 4).sort((a, b) => a - b);
const q = (a, f) => a[Math.min(a.length - 1, Math.floor(f * a.length))];
const zone = (lo, hi) => { const s = curve.filter((x) => x.r >= lo && x.r < hi).map((x) => x.Lmax * (x.ang * Math.PI / 180) / 4).sort((a, b) => a - b); const an = curve.filter((x) => x.r >= lo && x.r < hi).map((x) => x.ang).sort((a, b) => a - b); return s.length ? `angle p50 ${q(an, 0.5).toFixed(1)} p95 ${q(an, 0.95).toFixed(1)} deg; n ${s.length} p50 ${q(s, 0.5).toFixed(3)} p95 ${q(s, 0.95).toFixed(3)} max ${s[s.length - 1].toFixed(3)}` : 'none'; };
console.log(`${process.argv[2] ?? 'media/seal/seal.glb'} ${meshName}: ${pts.length} outline vertices, ${rows.length} with two edges, ${curve.length} on curves (0.5 to 40 deg)`);
console.log(`  sagitta at the close-up (${S} px/unit): p50 ${q(sag, 0.5).toFixed(3)} p95 ${q(sag, 0.95).toFixed(3)} p99 ${q(sag, 0.99).toFixed(3)} max ${sag[sag.length - 1].toFixed(3)} px`);
console.log(`  turning angle on curves: p50 ${q(curve.map((x) => x.ang).sort((a, b) => a - b), 0.5).toFixed(1)} p95 ${q(curve.map((x) => x.ang).sort((a, b) => a - b), 0.95).toFixed(1)} deg`);
const MAX_TURN = 14, MAX_SAG = 0.15, fails = [];
for (const [nm, lo, hi] of [['hub (ENTRY, numeral, verdict, rule)', 0, 0.6], ['inner groove', 0.6, 0.62], ['PREV ring', 0.62, 0.78], ['outer groove', 0.78, 0.81], ['hash ring', 0.81, 1]]) {
  console.log(`  ${nm}: ${zone(lo, hi)}`);
  const z = curve.filter((x) => x.r >= lo && x.r < hi);
  if (!z.length) continue;
  const an = q(z.map((x) => x.ang).sort((a, b) => a - b), 0.95), sg = q(z.map((x) => x.Lmax * (x.ang * Math.PI / 180) / 4).sort((a, b) => a - b), 0.95);
  if (an > MAX_TURN || sg > MAX_SAG) fails.push(`${nm}: the outline turns ${an.toFixed(1)} degrees a corner with a sagitta of ${sg.toFixed(3)} px at the 95th percentile, over ${MAX_TURN} degrees or ${MAX_SAG} px, so its curves read as facets at 3x`);
}
if (fails.length) { for (const f of fails) console.error('FAIL', f); process.exit(1); }
console.log(`PASS every zone of the first screen's seal turns at most ${MAX_TURN} degrees a corner, sagitta at most ${MAX_SAG} px at the close-up, at the 95th percentile`);
