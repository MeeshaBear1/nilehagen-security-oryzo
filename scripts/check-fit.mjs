// check-fit.mjs: the chain fits its frame. From the time all four seals stand in the row until the console arrives,
// at 1440 by 900 and at 390 by 844, every seal sits inside the viewport, and every label leaves at least 20 pixels
// clear of any other seal's rim (on a phone the second row of seals stands under the first row's labels, and the rims
// cut through the hashes). Run by npm run check. The seals and labels are placed exactly as src/seal/scene.js places
// them, from media/seal/stage.json through the engine's own timeline functions.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { cameraAt, trackAt, moodAt, pick } from '../src/fathom/stage.js';

const manifest = JSON.parse(readFileSync(new URL('../media/seal/stage.json', import.meta.url)));
const R = 1, T = 0.3, LABEL_DROP = 1.18;           // seal radius and thickness; scene.js hangs each label 1.18 units below
const LINE = 13 * 1.55, GAP = 2, LABEL_W = 130;    // css/site.css: .seal-labels li, 13 px at line-height 1.55
const CLEAR = 20, EDGE = 8;                         // the clearance asked for, and the margin to the viewport's edge
const fails = [];

// The window the check covers: every seal at its place in the row and the labels shown, until the chain has faded.
const labelsOn = (p) => (moodAt(manifest.mood, p).labels ?? 0) > 0.05;
for (const [layout, W, H] of [['wide', 1440, 900], ['narrow', 390, 844]]) {
  const narrow = layout === 'narrow';
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 500);
  cam.up.set(...manifest.up);
  let worst = Infinity, at = null, checked = 0;
  for (let p = 0.5; p <= 1.0001; p += 0.005) {
    if (!labelsOn(p)) continue;
    const mood = moodAt(manifest.mood, p);
    if ((mood.key ?? 1) < 0.15) continue; // the chain has gone dark ahead of the console
    checked++;
    const c = cameraAt(pick(manifest.camera, narrow), p);
    cam.position.set(...c.pos); cam.fov = c.fov; cam.lookAt(...c.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    const px = (v) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
    const seals = [1, 2, 3, 4].map((n) => {
      const tr = trackAt(pick(manifest.tracks[`seal-${n}-pivot`], narrow), p);
      const o = new THREE.Object3D(); o.position.set(...tr.pos); o.rotation.set(...tr.rot.map((d) => d * Math.PI / 180)); o.updateMatrixWorld();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < 360; i += 3) for (const y of [-T / 2, T / 2]) {
        const a = i * Math.PI / 180, [sx, sy] = px(new THREE.Vector3(R * Math.sin(a), y, R * Math.cos(a)).applyMatrix4(o.matrixWorld));
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      const [lx, ly] = px(o.position.clone().addScaledVector(camUp, -LABEL_DROP));
      const broken = (mood.tamper ?? 0) >= 0.5, lines = n === 4 && broken ? 3 : 2;
      return { n, box: [x0, x1, y0, y1], label: [lx - LABEL_W / 2, lx + LABEL_W / 2, ly, ly + lines * LINE + (lines - 1) * GAP] };
    });
    for (const s of seals) {
      const [x0, x1, y0, y1] = s.box;
      if (x0 < EDGE || x1 > W - EDGE || y0 < EDGE || y1 > H - EDGE) fails.push(`${layout} p ${p.toFixed(3)}: seal ${s.n} leaves the frame (${x0.toFixed(0)}..${x1.toFixed(0)} x ${y0.toFixed(0)}..${y1.toFixed(0)})`);
      const [lx0, lx1, ly0, ly1] = s.label;
      if (ly1 > H - EDGE) fails.push(`${layout} p ${p.toFixed(3)}: label ${s.n} runs off the bottom of the frame`);
      for (const o of seals) {
        if (o === s) continue;
        const [ox0, ox1, oy0, oy1] = o.box;
        if (lx1 <= ox0 || lx0 >= ox1) continue; // no horizontal overlap, no conflict
        // Clear space between the label and the other seal, above or below it.
        const gap = oy0 >= ly0 ? oy0 - ly1 : ly0 - oy1;
        if (gap < worst) { worst = gap; at = `${layout} p ${p.toFixed(3)}: label ${s.n} to seal ${o.n}`; }
        if (gap < CLEAR) fails.push(`${layout} p ${p.toFixed(3)}: label ${s.n} sits ${gap.toFixed(1)} px from seal ${o.n}'s rim, under the ${CLEAR} px asked for`);
      }
    }
  }
  if (!checked) fails.push(`${layout}: no frame of the chain was checked; the labels never show`);
  else console.log(`${layout}: ${checked} frames, nearest label to another seal ${worst === Infinity ? 'none in line' : `${worst.toFixed(1)} px (${at})`}`);
}
if (fails.length) { for (const f of [...new Set(fails)].slice(0, 40)) console.error('FAIL', f); process.exit(1); }
console.log(`PASS the chain fits: every seal in frame and every label at least ${CLEAR} px from another seal's rim`);
