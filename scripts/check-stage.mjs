// check-stage.mjs: the 'smooth' timelines in media/seal/stage.json hit every key, hold where a key repeats, never pass
// a key, and carry their speed across each key (the pop in the turn was a jump in speed where two eases met). Then the
// chain: no two seals ever occupy the same steel at any point of the scroll, and once the row is formed its seals keep
// one height through the tamper (review 3 saw seal 2 slice through seal 1 as it slid out, and seal 4 sit 20 px high).
// Run by npm run check; node scripts/check-stage.mjs <other manifest> checks a fixture.
import { readFileSync } from 'node:fs';
import { trackAt, cameraAt, pick, moodAt } from '../src/fathom/stage.js';

const manifest = JSON.parse(readFileSync(process.argv[2] ?? new URL('../media/seal/stage.json', import.meta.url)));
const fails = [];
const timelines = [];
for (const v of ['wide', 'narrow']) {
  timelines.push([`camera.${v}`, manifest.camera[v], (p) => [...cameraAt(manifest.camera[v], p).pos, ...cameraAt(manifest.camera[v], p).target], (k) => [...k.pos, ...k.target]]);
  for (const [name, t] of Object.entries(manifest.tracks)) {
    if (t[v]?.some((k) => k.ease === 'smooth')) timelines.push([`${name}.${v}`, t[v], (p) => { const r = trackAt(t[v], p); return [...r.pos, ...r.rot]; }, (k) => [...k.pos, ...(k.rot ?? [0, 0, 0])]]);
  }
}
const smooth = timelines.filter(([, keys]) => keys.some((k) => k.ease === 'smooth'));
if (!smooth.length) fails.push('no timeline uses ease smooth');
for (const [name, keys, at, of] of smooth) {
  if (!keys.slice(1).every((k) => k.ease === 'smooth')) fails.push(`${name}: every key after the first must be smooth, or speed jumps where the eases meet`);
  keys.forEach((k, i) => {
    const got = at(k.at), want = of(k);
    if (got.some((g, c) => Math.abs(g - want[c]) > 1e-9)) fails.push(`${name}: misses key ${i} at ${k.at}`);
    if (i && i < keys.length - 1) {
      const e = 1e-6, l = at(k.at - e), r = at(k.at + e), pv = of(keys[i - 1]), nx = of(keys[i + 1]);
      // Speed on each side of the key, per unit of progress, against the mean speed of the two segments it joins; a jump
      // of more than 2 percent of that is a visible kink.
      got.forEach((g, c) => {
        const vl = (g - l[c]) / e, vr = (r[c] - g) / e;
        const scale = Math.max(1e-6, Math.abs(g - pv[c]) / (k.at - keys[i - 1].at), Math.abs(nx[c] - g) / (keys[i + 1].at - k.at));
        if (Math.abs(vl - vr) / scale > 0.02) fails.push(`${name}: speed jumps at key ${i} (${k.at}), channel ${c}: ${vl.toFixed(2)} to ${vr.toFixed(2)}`);
      });
    }
    if (i) {
      const a = of(keys[i - 1]);
      for (let s = 0.05; s < 1; s += 0.05) {
        const v = at(keys[i - 1].at + s * (k.at - keys[i - 1].at));
        v.forEach((x, c) => {
          const lo = Math.min(a[c], want[c]) - 1e-9, hi = Math.max(a[c], want[c]) + 1e-9;
          if (x < lo || x > hi) fails.push(`${name}: passes beyond its keys between ${keys[i - 1].at} and ${k.at}, channel ${c}`);
        });
      }
    }
  });
}
// The chain. A seal is a disc of radius R and thickness T about its pivot (scene.js centres each seal's group on it),
// with its axis along the pivot's local y after the track's XYZ rotation. Points spread through one seal's steel are
// tested against the other's volume, both ways, every 0.0005 of progress.
const R = 1, T = 0.3, EPS = 0.002, D2R = Math.PI / 180;
const rotXYZ = ([x, y, z]) => {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x * D2R), Math.sin(x * D2R), Math.cos(y * D2R), Math.sin(y * D2R), Math.cos(z * D2R), Math.sin(z * D2R)];
  // three.js Euler 'XYZ': R = Rx * Ry * Rz
  return [[cy * cz, -cy * sz, sy], [cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy], [sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy]];
};
const mul = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const tmul = (M, v) => [0, 1, 2].map((c) => M[0][c] * v[0] + M[1][c] * v[1] + M[2][c] * v[2]);
const samples = [];
for (const yy of [-T / 2, 0, T / 2]) for (const rr of [0.35, 0.7, R]) for (let a = 0; a < 48; a++) samples.push([rr * Math.cos(a * Math.PI / 24), yy, rr * Math.sin(a * Math.PI / 24)]);
const seals = [1, 2, 3, 4].map((i) => manifest.tracks[`seal-${i}-pivot`]).filter(Boolean);
for (const narrow of [false, true]) {
  const v = narrow ? 'narrow' : 'wide';
  const keys = seals.map((t) => pick(t, narrow));
  let hits = 0;
  for (let q = 0; q <= 1.00001; q += 0.0005) {
    const pose = keys.map((k) => { const r = trackAt(k, q); return { c: r.pos, M: rotXYZ(r.rot) }; });
    for (let i = 0; i < pose.length; i++) for (let j = 0; j < pose.length; j++) {
      if (i === j) continue;
      const A = pose[i], B = pose[j];
      if (Math.hypot(A.c[0] - B.c[0], A.c[1] - B.c[1], A.c[2] - B.c[2]) > 2 * Math.hypot(R, T / 2)) continue;
      const inside = samples.some((s) => {
        const w = mul(A.M, s).map((x, c) => x + A.c[c]);
        const l = tmul(B.M, w.map((x, c) => x - B.c[c]));
        return Math.abs(l[1]) < T / 2 - EPS && Math.hypot(l[0], l[2]) < R - EPS;
      });
      if (inside && hits++ < 3) fails.push(`chain.${v}: seal ${i + 1} runs into seal ${j + 1} at p ${q.toFixed(4)}`);
    }
    // Once the row is formed (every seal in place by 0.67), each row keeps one height, tampered or not.
    if (q >= 0.67 && pose.length === 4) {
      const rows = narrow ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]];
      for (const row of rows) {
        const ys = row.map((i) => pose[i].c[1]);
        if (Math.max(...ys) - Math.min(...ys) > 1e-6) { fails.push(`chain.${v}: row ${row.map((i) => i + 1).join(',')} leaves one height at p ${q.toFixed(4)} (${ys.map((y) => y.toFixed(3)).join(', ')})`); break; }
      }
    }
  }
}
// From round 36 the stage draws at the screen's own density up to 3 device pixels per CSS pixel. The shelf's cap of 2 made
// every 3x phone a 2x picture stretched by half, which stepped the texels along the cuts and grooves (review 25, finding 3).
if (!(manifest.pixelRatio >= 3)) fails.push(`pixelRatio is ${manifest.pixelRatio ?? 'unset (2)'}, so a 3x screen shows the seal drawn at 2x and stretched`);
// From round 38 the stage fades the fine engraving (mood.fine, read by src/seal/scene.js): none of it while the first
// screen's or the turn's beat is on screen (mood.hero or mood.b1 above 0), all of it wherever the chain is captioned
// (mood.labels above 0). Round 37 faded by pixel size alone, and the desk's chain stands too near the first screen's
// size for any size to tell them apart (build/instruments/r38/span.txt; review 27, finding 3).
if (!manifest.mood.fine) fails.push('mood.fine is unset, so the fine engraving on the chain fades only by pixel size and stays as dark ticks');
else for (let q = 0; q <= 1.00001; q += 0.001) {
  const m = moodAt(manifest.mood, q);
  if ((m.hero > 0 || m.b1 > 0) && m.fine !== 0) { fails.push(`mood.fine is ${m.fine.toFixed(3)} at p ${q.toFixed(3)}, while the first screen or the turn is on screen`); break; }
  if (m.labels > 0 && m.fine < 1) { fails.push(`mood.fine is ${m.fine.toFixed(3)} at p ${q.toFixed(3)}, while the chain is captioned`); break; }
}
if (fails.length) { for (const f of [...new Set(fails)].slice(0, 24)) console.error('FAIL', f); process.exit(1); }
console.log(`PASS ${smooth.length} smooth timelines hit their keys, hold, never pass a key and carry their speed across every key`);
console.log('PASS the chain: no two seals meet at any step of 0.0005, and each formed row keeps one height through the tamper');
console.log('PASS mood.fine: none of the fine engraving fades on the first screen or through the turn, and all of it on the captioned chain');
