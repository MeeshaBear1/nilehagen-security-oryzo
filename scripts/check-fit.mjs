// check-fit.mjs: the chain fits its frame. From the time each seal's label shows (manifest labelsAt, from round 22 one
// seal at a time as each stands in its place) until the console arrives,
// at 1440 by 900 and at 390 by 844, every seal sits inside the viewport, and every label leaves at least 20 pixels
// clear of any other seal's rim (on a phone the second row of seals stands under the first row's labels, and the rims
// cut through the hashes). Run by npm run check. The seals and labels are placed exactly as src/seal/scene.js places
// them, from media/seal/stage.json through the engine's own timeline functions.
// Second, no seal crosses the words beside it. Over the whole scroll, on both layouts, while a beat's words show at all
// (its opacity over 0.05), every seal's outline keeps at least WORDS_CLEAR pixels from every line of those words, the
// lines as build/review/lines.mjs measured them on the served page (scripts/beat-lines.json) and moved by the beat's
// own translate as it fades. Review 6 saw seal 1 pass through the chain's words on a phone (frame #32). From round 23 the phone's first two beats
// travel further (css/site.css, the max-aspect-ratio 3/4 block): the turn's headline rises as it leaves (6svh from round 24, read from the
// stylesheet), on the b1out mood (its lines in the top half of the phone's screen; its body stands at the foot and fades in place), and the
// chain's words come up from 4svh low, so the model below moves them the same way. b1out must climb exactly as b1
// falls, or the words would rise while still whole.
// Third, from round 26, the console's sheet rises over the pinned stage and covers the whole screen by p 1, under a
// fall of FALL_MAX svh or less, and from round 24 no frame from p 0.8 stands with the seals under half their light while
// the sheet shows on under a tenth of the screen (round 27). The sheet's top stands at 600svh less its margin-top in css/site.css.
//   CSS=<file> reads another stylesheet, so a sheet that rises too soon can be shown failing.
//   MANIFEST=<file> node scripts/check-fit.mjs checks another manifest, so a failing one can be shown failing;
//   LINES=<file> swaps the measured lines the same way, so a stale measure can be shown failing.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { cameraAt, trackAt, moodAt, pick } from '../src/fathom/stage.js';

const manifest = JSON.parse(readFileSync(process.env.MANIFEST ?? new URL('../media/seal/stage.json', import.meta.url)));
const R = 1, T = 0.3, LABEL_DROP = 1.18;           // seal radius and thickness; scene.js hangs each label 1.18 units below
const LINE = 13 * 1.55, GAP = 2, LABEL_W = 130;    // css/site.css: .seal-labels li, 13 px at line-height 1.55
// From round 27 a phone's caption sets its hash and the hash it points back to on one line, 11 px mono, measured at 125 px with an arrow for the word prev
// wide (css .seal-labels at max-aspect-ratio 3/4); LABEL_W_NARROW may be set to try another width.
const LABEL_W_NARROW = +(process.env.LABEL_W_NARROW ?? 130);
const css = readFileSync(process.env.CSS ?? new URL('../css/site.css', import.meta.url), 'utf8');
// From round 27 two captions on one row stand at least LABEL_APART px apart (review 16: at the tamper's framing a phone's
// columns stand about 120 px apart, and captions carrying the back-link ran into each other). Once the chain's words have
// left (mood b2 at 0) a phone's caption may let the back-link stand down (css .stage:not(.is-chain) .seal-prev), and then
// it is as wide as its own lines, measured at 390x844 (r27/caps2): 61 to 64 px, and 101 for entry 4 with NOT REACHED.
// BROKEN takes a line of its own there, so entry 3 runs to three lines once the chain is broken.
const LABEL_APART = 8, BARE_W_NARROW = 66;
const prevStandsDown = /\.stage:not\(\.is-chain\) \.seal-labels \.seal-prev \{ display: none; \}/.test(css);
const capW = (n, narrow, broken, chain) => !narrow ? LABEL_W : chain || !prevStandsDown ? LABEL_W_NARROW
  : broken && n === 4 ? 101 : BARE_W_NARROW;
const CLEAR = 20, EDGE = 8;                         // the clearance asked for, and the margin to the viewport's edge
const fails = [];

// The window the check covers: each seal from the moment its label shows, until the chain has faded. scene.js fades a
// label in over LABEL_FADE of progress from its labelsAt entry, under the labels mood.
const LABEL_FADE = 0.015;
const labelFrom = (n, narrow) => (manifest.labelsAt ? pick(manifest.labelsAt, narrow)[n - 1] : 0);
const labelOn = (n, p, narrow) => (moodAt(manifest.mood, p).labels ?? 0) > 0.05 && (p - labelFrom(n, narrow)) / LABEL_FADE > 0.05;
for (const [layout, W, H] of [['wide', 1440, 900], ['narrow', 390, 844]]) {
  const narrow = layout === 'narrow';
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 500);
  cam.up.set(...manifest.up);
  let worst = Infinity, at = null, checked = 0;
  for (let p = 0.5; p <= 1.0001; p += 0.005) {
    if (![1, 2, 3, 4].some((n) => labelOn(n, p, narrow))) continue;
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
      const chain = (mood.b2 ?? 0) > 0, broken = (mood.tamper ?? 0) >= 0.5, lines = (broken && (n === 4 || n === 3 && narrow) ? 3 : 2) + (narrow ? 0 : 1); // a desk's captions add the back-link (css .seal-prev)
      return { n, on: labelOn(n, p, narrow), box: [x0, x1, y0, y1], label: [lx - capW(n, narrow, broken, chain) / 2, lx + capW(n, narrow, broken, chain) / 2, ly, ly + lines * LINE + (lines - 1) * GAP] };
    });
    // From round 25 the camera lifts the chain up and out of the console sheet's way (moods rise and riseN, in svh), so
    // once the lift has begun a seal may leave through the top of the frame, under the navigation's band.
    const lifting = (mood[narrow ? 'riseN' : 'rise'] ?? 0) > 0;
    for (const s of seals) {
      // A seal still on its way in comes from beyond the frame; it is held to the frame once its label shows.
      if (!s.on) continue;
      const [x0, x1, y0, y1] = s.box;
      if (x0 < EDGE || x1 > W - EDGE || (!lifting && y0 < EDGE) || y1 > H - EDGE) fails.push(`${layout} p ${p.toFixed(3)}: seal ${s.n} leaves the frame (${x0.toFixed(0)}..${x1.toFixed(0)} x ${y0.toFixed(0)}..${y1.toFixed(0)})`);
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
    const shown = seals.filter((s) => s.on);
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
      const [a0, a1, ay0, ay1] = shown[i].label, [b0, b1, by0, by1] = shown[j].label;
      if (ay1 <= by0 || by1 <= ay0) continue; // on different rows
      const apart = Math.max(b0 - a1, a0 - b1);
      if (apart < LABEL_APART) fails.push(`${layout} p ${p.toFixed(3)}: captions ${shown[i].n} and ${shown[j].n} stand ${apart.toFixed(1)} px apart, under the ${LABEL_APART} px asked for`);
    }
  }
  if (!checked) fails.push(`${layout}: no frame of the chain was checked; the labels never show`);
  else console.log(`${layout}: ${checked} frames, nearest label to another seal ${worst === Infinity ? 'none in line' : `${worst.toFixed(1)} px (${at})`}`);
}
// The words. Each beat's text in index.html must still be the text that was measured, or the lines are stale.
const WORDS_CLEAR = 12, SHOWN = 0.05, BEAT_KEY = { turn: 'b1', chain: 'b2', tamper: 'b3' };
const lines = JSON.parse(readFileSync(process.env.LINES ?? new URL('./beat-lines.json', import.meta.url)));
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const beat of Object.keys(BEAT_KEY)) {
  const m = html.match(new RegExp(`<article class="beat" data-beat="${beat}"[^>]*>([\\s\\S]*?)</article>`));
  const text = m ? m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : null;
  if (text !== lines.text[beat]) fails.push(`the ${beat} beat's words changed since they were measured; run node build/review/lines.mjs <url>`);
}
for (let p = 0; p <= 1.0001; p += 0.0025) {
  const m = moodAt(manifest.mood, p), want = p < 0.3 ? 0 : 1 - (m.b1 ?? 0);
  if (Math.abs((m.b1out ?? 0) - want) > 0.001) { fails.push(`p ${p.toFixed(4)}: b1out reads ${(m.b1out ?? 0).toFixed(3)} where the turn's words have faded to ${(m.b1 ?? 0).toFixed(3)}`); break; }
}
// A seal's outline on screen: the convex hull of both faces' rims, projected.
const hull = (pts) => {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const p of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(pts), ...half([...pts].reverse())];
};
const inside = (poly, [x, y]) => poly.every((a, i) => { const b = poly[(i + 1) % poly.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; });
// Distance from the outline to a line's box: negative when they overlap.
const gapTo = (poly, [l, t, r, b]) => {
  if (poly.some(([x, y]) => x > l && x < r && y > t && y < b) || [[l, t], [r, t], [r, b], [l, b]].some((c) => inside(poly, c))) return -1;
  return Math.min(...poly.map(([x, y]) => Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b))));
};
// The phone's rise for the turn's headline, as a share of the screen's height, read from the rule that moves it.
const riseRule = css.match(/--b1out, 0\) \* -(\d+(?:\.\d+)?)svh/);
if (!riseRule) fails.push('css/site.css: no rise found for the turn\'s headline on the b1out mood');
const RISE = riseRule ? +riseRule[1] / 100 : 0;
for (const [layout, W, H] of [['wide', 1440, 900], ['narrow', 390, 844]]) {
  const narrow = layout === 'narrow';
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 500);
  cam.up.set(...manifest.up);
  let worst = Infinity, at = null;
  for (let p = 0; p <= 1.0001; p += 0.0025) {
    const mood = moodAt(manifest.mood, p);
    const shown = Object.entries(BEAT_KEY).filter(([, k]) => (mood[k] ?? 0) > SHOWN);
    if (!shown.length) continue;
    const c = cameraAt(pick(manifest.camera, narrow), p);
    cam.position.set(...c.pos); cam.fov = c.fov; cam.lookAt(...c.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    for (const n of [1, 2, 3, 4]) {
      const tr = trackAt(pick(manifest.tracks[`seal-${n}-pivot`], narrow), p);
      const o = new THREE.Object3D(); o.position.set(...tr.pos); o.rotation.set(...tr.rot.map((d) => d * Math.PI / 180)); o.updateMatrixWorld();
      const pts = [];
      for (let i = 0; i < 360; i += 2) for (const y of [-T / 2, T / 2]) {
        const a = i * Math.PI / 180, q = new THREE.Vector3(R * Math.sin(a), y, R * Math.cos(a)).applyMatrix4(o.matrixWorld).project(cam);
        if (q.z < 1) pts.push([(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]);
      }
      const poly = hull(pts);
      for (const [beat, k] of shown) {
        // css/site.css: a beat rides 3svh low as it fades; on a phone the turn's headline also rises RISE as it leaves,
        // and the chain's words come up from 4svh low.
        const b = mood[k], dy = !narrow || beat === 'tamper' ? (1 - b) * 0.03 * H
          : beat === 'turn' ? (1 - b) * 0.03 * H : (1 - b) * 0.04 * H;
        // From round 25 the words climb with the chain as the camera lifts it (moods rise and riseN, in svh).
        const climb = (mood[narrow ? 'riseN' : 'rise'] ?? 0) / 100 * H;
        for (const [l, t, r, bt] of lines[layout][k]) {
          const lift = climb + (narrow && beat === 'turn' && t < H / 2 ? (mood.b1out ?? 0) * RISE * H : 0);
          const gap = gapTo(poly, [l, t + dy - lift, r, bt + dy - lift]);
          if (gap < worst) { worst = gap; at = `${layout} p ${p.toFixed(4)}: seal ${n} to the ${beat} words (shown ${b.toFixed(2)})`; }
          if (gap < WORDS_CLEAR) fails.push(`${layout} p ${p.toFixed(4)}: seal ${n} ${gap < 0 ? 'crosses' : `sits ${gap.toFixed(1)} px from`} the ${beat} words (shown ${b.toFixed(2)}), under the ${WORDS_CLEAR} px asked for`);
        }
      }
    }
  }
  console.log(`${layout}: nearest seal to any shown words ${worst < 0 ? 'crossing' : `${worst.toFixed(1)} px`} (${at})`);
}
// The fall. css/site.css may pull the sheet up over the stage with a negative margin-top, once for every screen and once
// more inside the phone's block, and may hang a fall above it on ::before; with neither, the sheet starts where the
// stage ends, at 600svh. From round 24 a second rule rides here: no frame stands with the seals under half their light
// while the sheet covers under half the screen (review 13, finding 3: round 23's seals went dark at p 0.9 with the sheet
// still below the screen, about 500 px of black).
// From round 26 the sheet rises over the pinned stage from the bottom and covers the whole screen by p 1, so the stage
// unpins only under it and nothing of the stage (its words, its seals, its captions) ever passes behind the navigation
// (review 15, finding 1: round 25's lift carried them up into the band's edge, and the sheet never covered the chain).
// That replaces round 25's rule that the fall stays clear of every lit seal, which came from review 12's 30svh gradient
// that erased the seals and left their rims floating; the sheet's edge is now a short shadow, not a skirt.
// From round 27 the stage may go dark once the sheet has entered (review 16, finding 1: the sheet's edge cut across
// lit seals at p 0.9 and asked for the stage to fade ahead of it), so a frame is empty when the seals are under half
// their light and the sheet shows on under ENTERED of the screen: review 13's black frames had no sheet on screen at all.
const EMPTY = 0.5, ENTERED = 0.1, FALL_MAX = 4;
const margins = [...css.matchAll(/\+ \.chapter--gate \{[^}]*margin-top: -(\d+(?:\.\d+)?)svh/g)].map((m) => +m[1]);
const fallRule = css.match(/\+ \.chapter--gate::before \{[^}]*height: (\d+(?:\.\d+)?)svh/);
const fallH = fallRule ? +fallRule[1] : 0;
// The sheet is at least as tall as the stretch of stage it lies over, or the stage shows beneath it: round 26's sheet was
// about 785 px tall at 1440x900 after a break, and the captions stood under the console as the stage unpinned.
const heights = [...css.matchAll(/\+ \.chapter--gate \{[^}]*min-height: (\d+(?:\.\d+)?)svh/g)].map((m) => +m[1]);
const lit0 = moodAt(manifest.mood, 0.75).key; // the broken chain's light, while it stands (round 27: held from 0.70 to 0.785)
if (fallH > FALL_MAX) fails.push(`css/site.css: the sheet's fall is ${fallH}svh deep, over the ${FALL_MAX}svh shadow asked for; a deeper skirt erases the seals and leaves their rims floating (review 12)`);
for (const layout of ['wide', 'narrow']) {
  const narrow = layout === 'narrow', margin = (narrow ? margins[1] ?? margins[0] : margins[0]) ?? 0;
  let emptiest = null;
  for (let p = 0.8; p <= 1.0001; p += 0.0025) {
    const top = 600 - margin - 500 * p, lit = moodAt(manifest.mood, p).key / lit0;
    const cover = Math.min(1, Math.max(0, (100 - top) / 100));
    if (emptiest === null || Math.max(lit, cover) < emptiest.v) emptiest = { v: Math.max(lit, cover), at: `p ${p.toFixed(4)}, seals at ${(lit * 100).toFixed(0)} percent, sheet over ${(cover * 100).toFixed(0)} percent` };
    if (lit < EMPTY && cover < ENTERED) fails.push(`${layout} p ${p.toFixed(4)}: the screen stands empty, the seals at ${(lit * 100).toFixed(0)} percent of their light and the sheet over ${(cover * 100).toFixed(0)} percent of the screen`);
  }
  // At p 1 the stage unpins and scrolls away; whatever the sheet does not cover then passes behind the navigation.
  const cover1 = Math.min(1, Math.max(0, margin / 100));
  if (cover1 < 1) fails.push(`${layout}: the stage unpins at p 1 with the sheet over ${(cover1 * 100).toFixed(0)} percent of the screen (margin -${margin}svh), so the rest of the stage passes behind the navigation`);
  const minH = (narrow ? heights[1] ?? heights[0] : heights[0]) ?? 0;
  if (minH < margin) fails.push(`${layout}: the sheet lies over ${margin}svh of the stage but is held only ${minH}svh tall (css min-height), so when its content is shorter the stage shows beneath it as it unpins`);
  // How much of the broken chain's light the stage keeps as it unpins (from round 27 it dims ahead of the sheet).
  const dim = moodAt(manifest.mood, 1).key / lit0;
  console.log(`${layout}: the sheet (margin -${margin}svh, fall ${fallH}svh) enters at p ${((500 - margin) / 500).toFixed(2)} and covers ${(cover1 * 100).toFixed(0)} percent of the screen as the stage unpins; the seals hold ${(dim * 100).toFixed(0)} percent of their light at p 1; the emptiest frame ${emptiest.at}`);
}
// The deal. From round 25 (review 14, finding 5) the chain fills its frame as it forms. From p 0.47, when seal 1 leaves
// the centre, until the chain's words leave, the side the row grows into (the right SIDE of a desk's screen, the bottom
// SIDE of a phone's) never stands without a seal at least half inside it for more than HALF_RUN px of scroll; no two captions start within
// APART of progress; and no caption is whole before its seal stands within DOCK units of its place in the row.
const HALF_RUN = 200, SIDE = 0.4, APART = 0.005, DOCK = 0.1, ROW = 0.7;
for (const [layout, W, H] of [['wide', 1440, 900], ['narrow', 390, 844]]) {
  const narrow = layout === 'narrow';
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 500);
  cam.up.set(...manifest.up);
  let run = 0, longest = 0, longAt = null;
  for (let p = 0.47; p <= 0.7101; p += 0.0025) {
    const c = cameraAt(pick(manifest.camera, narrow), p);
    cam.position.set(...c.pos); cam.fov = c.fov; cam.lookAt(...c.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const filled = [1, 2, 3, 4].some((n) => {
      const tr = trackAt(pick(manifest.tracks[`seal-${n}-pivot`], narrow), p);
      const o = new THREE.Object3D(); o.position.set(...tr.pos); o.rotation.set(...tr.rot.map((d) => d * Math.PI / 180));
      if (tr.scale) o.scale.setScalar(tr.scale);
      o.updateMatrixWorld();
      // a along the axis the row grows on, b across it; a seal waiting beyond the frame is not in it.
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (let i = 0; i < 360; i += 6) {
        const q = new THREE.Vector3(R * Math.sin(i * Math.PI / 180), 0, R * Math.cos(i * Math.PI / 180)).applyMatrix4(o.matrixWorld).project(cam);
        const sx = (q.x + 1) / 2 * W, sy = (1 - q.y) / 2 * H, [s, t] = narrow ? [sy, sx] : [sx, sy];
        a0 = Math.min(a0, s); a1 = Math.max(a1, s); b0 = Math.min(b0, t); b1 = Math.max(b1, t);
      }
      const far = narrow ? H : W, mid = far * (1 - SIDE), across = narrow ? W : H;
      return a1 > a0 && (b0 + b1) / 2 > 0 && (b0 + b1) / 2 < across && (Math.min(a1, far) - Math.max(a0, mid)) / (a1 - a0) >= 0.5;
    });
    run = filled ? 0 : run + 0.0025 * 5 * H;
    if (run > longest) { longest = run; longAt = p; }
  }
  const half = `${narrow ? 'bottom' : 'right'} ${SIDE * 100} percent`;
  if (longest > HALF_RUN) fails.push(`${layout}: the ${half} stands without a seal for ${longest.toFixed(0)} px of scroll, to p ${longAt.toFixed(4)}, over the ${HALF_RUN} px allowed`);
  const at = pick(manifest.labelsAt ?? { wide: [0, 0, 0, 0] }, narrow);
  const order = [...at].sort((a, b) => a - b);
  order.forEach((v, i) => { if (i && v - order[i - 1] < APART - 1e-9) fails.push(`${layout}: two captions start together at p ${order[i - 1]} and ${v}, under ${APART} apart`); });
  at.forEach((v, i) => {
    const keys = pick(manifest.tracks[`seal-${i + 1}-pivot`], narrow), whole = v + LABEL_FADE, now = trackAt(keys, whole).pos, end = trackAt(keys, ROW).pos;
    const d = Math.hypot(...now.map((x, k) => x - end[k]));
    if (d > DOCK) fails.push(`${layout}: caption ${i + 1} is whole at p ${whole.toFixed(3)} while its seal stands ${d.toFixed(2)} units from its place`);
  });
  console.log(`${layout}: the ${half} stands empty at most ${longest.toFixed(0)} px of scroll while the chain forms; captions start at ${at.join(', ')}`);
}
if (fails.length) { for (const f of [...new Set(fails)].slice(0, 40)) console.error('FAIL', f); process.exit(1); }
console.log(`PASS the chain fits: every seal in frame, every label at least ${CLEAR} px from another seal's rim, every seal at least ${WORDS_CLEAR} px from the words beside it, the sheet covers the stage before it unpins, no frame stands empty, the chain fills its frame as it forms and each caption arrives with its own seal`);
