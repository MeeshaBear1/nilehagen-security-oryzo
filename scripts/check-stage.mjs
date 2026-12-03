// check-stage.mjs: the 'smooth' timelines in media/seal/stage.json hit every key, hold where a key repeats, never pass
// a key, and carry their speed across each key (the pop in the turn was a jump in speed where two eases met).
// Run by npm run check.
import { readFileSync } from 'node:fs';
import { trackAt, cameraAt } from '../src/fathom/stage.js';

const manifest = JSON.parse(readFileSync(new URL('../media/seal/stage.json', import.meta.url)));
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
if (fails.length) { for (const f of [...new Set(fails)]) console.error('FAIL', f); process.exit(1); }
console.log(`PASS ${smooth.length} smooth timelines hit their keys, hold, never pass a key and carry their speed across every key`);
