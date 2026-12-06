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
// From round 30 the seals keep their light until the sheet covers the screen, and no words or captions stand under its edge.
//   CSS=<file> reads another stylesheet, so a sheet that rises too soon can be shown failing.
//   MANIFEST=<file> node scripts/check-fit.mjs checks another manifest, so a failing one can be shown failing;
//   LINES=<file> swaps the measured lines the same way, so a stale measure can be shown failing.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { cameraAt, trackAt, moodAt, pick } from '../src/fathom/stage.js';

const manifest = JSON.parse(readFileSync(process.env.MANIFEST ?? new URL('../media/seal/stage.json', import.meta.url)));
const R = 1, T = 0.3, LABEL_DROP = 1.18;           // seal radius and thickness; scene.js hangs each label 1.18 units below
const LINE = 13 * 1.55, GAP = 2, LABEL_W = 188;    // css/site.css: .seal-labels li, 13 px at line-height 1.55
// From round 30 a desk's caption carries a fourth line, the rule its seal answered under (css .seal-rule), and entry 3's
// money-waits-for-a-person sets it 187.2 px wide at 1440x900 (build/instruments/r30/caps.txt), where round 29's three lines
// took 130. From round 34 a phone's caption carries it too, on the line under the entry as a desk's does (review 22,
// finding 3, and review 23: a phone visitor could not read which rule entry 3 broke anywhere on the stage).
// A phone's caption is set as a block at line-height 1.3, every line a 13 px line box with no gap between (round 28).
const LINE_N = 13 * +(process.env.LINE_HEIGHT_NARROW ?? 1.3), GAP_N = 0;
// From round 28 a phone's caption sets the hash it points back to on a line of its own, as a desk's does (css .seal-prev
// at max-aspect-ratio 3/4), 11 px mono. From round 34 each caption's width is its own, measured at 390x844 with the rule
// set (build/instruments/r34/caps.txt): entry 3's money-waits-for-a-person sets 162 px, and entry 4 runs to 169 once
// NOT REACHED stands on its line again.
// From round 35 a phone sets the back-link on the hash's line (css .seal-prev::before, a gap in place of a line break),
// so its caption runs to three lines, and the hash line sets 155 px (build/instruments/r35/caps.txt).
const W_NARROW = { 1: 155, 2: 155, 3: 162, 4: 155 }, W_NARROW_BROKEN = { 4: 169 };
// From round 27 two captions on one row stand at least LABEL_APART px apart (review 16: at the tamper's framing a phone's
// columns stand about 120 px apart, and captions carrying the back-link ran into each other). On a phone BROKEN takes a
// line of its own, so entry 3 runs to four lines once the chain is broken, as entry 4 does with NOT REACHED. From round 34
// both sit on the entry's line again, on a phone as on a desk, and every caption runs to four lines.
const LABEL_APART = 8;
const css = readFileSync(process.env.CSS ?? new URL('../css/site.css', import.meta.url), 'utf8');
const PREV_INLINE = /\.seal-prev::before \{ content: "\\00a0/.test(css);
const capLines = (narrow) => (narrow && PREV_INLINE ? 3 : 4);
const capW = (n, narrow, broken) => !narrow ? LABEL_W : (broken && W_NARROW_BROKEN[n]) || W_NARROW[n];
const CLEAR = 20, EDGE = 8;                         // the clearance asked for, and the margin to the viewport's edge
// From round 35 a phone asks more of its captions (review 24, finding 3: at p 0.565 to 0.617 entry 1's back-link stood
// 39 px over seal 3's rim and read as lying on it, seals 3 and 4 flew in under captions already showing, and the second
// row's captions stood 14 px off the bottom edge and read as clipped). A phone caption keeps CLEAR_N px from any other
// seal's rim, over twice the 13 px between a caption and its own seal, so each caption reads as its own seal's; and its
// foot stands FOOT_N px above the bottom of the screen, clear of the 34 px a phone keeps for its home indicator.
const CLEAR_N = +(process.env.CLEAR_N ?? 32), FOOT_N = +(process.env.FOOT_N ?? 40);
const fails = [];
// From round 34 no screen hides the rule a seal answered under: a stylesheet that sets .seal-rule to display none, on any
// screen, leaves that caption without its rule's name.
for (const m of css.matchAll(/([^{}]*\.seal-rule[^{}]*)\{([^}]*)\}/g)) if (/display:\s*none/.test(m[2])) fails.push(`css/site.css: ${m[1].trim()} hides the rule's name, so a caption on that screen cannot say which rule its seal answered under`);
// The console's sheet. css/site.css pulls it up over the pinned stage with a negative margin-top, once for every screen and
// once more inside the phone's block; with neither it starts where the stage ends, at 600svh. Its top then stands at
// sheetTop(p) percent of the screen's height (100 before it enters, 0 once it covers the screen).
const margins = [...css.matchAll(/\+ \.chapter--gate \{[^}]*margin-top: -(\d+(?:\.\d+)?)svh/g)].map((m) => +m[1]);
const marginOf = (narrow) => (narrow ? margins[1] ?? margins[0] : margins[0]) ?? 0;
const sheetTop = (p, narrow) => Math.min(100, Math.max(0, 600 - marginOf(narrow) - 500 * p));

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
      const broken = (mood.tamper ?? 0) >= 0.5, lines = capLines(narrow); // entry, the rule, hash, back-link (css .seal-rule, .seal-prev); BROKEN and NOT REACHED sit on the entry's line
      return { n, on: labelOn(n, p, narrow), box: [x0, x1, y0, y1], label: [lx - capW(n, narrow, broken) / 2, lx + capW(n, narrow, broken) / 2, ly, ly + lines * (narrow ? LINE_N : LINE) + (lines - 1) * (narrow ? GAP_N : GAP)] };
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
      if (ly1 > H - (narrow ? FOOT_N : EDGE)) fails.push(`${layout} p ${p.toFixed(3)}: label ${s.n}'s foot stands at ${ly1.toFixed(0)} px, ${(H - ly1).toFixed(0)} px off the bottom of the frame, under the ${narrow ? FOOT_N : EDGE} asked for`);
      // From round 30 a caption is gone before the sheet's edge reaches it (review 16 saw the sheet cut the captions).
      const sheetY = H * sheetTop(p, narrow) / 100;
      if (ly1 > sheetY) fails.push(`${layout} p ${p.toFixed(3)}: label ${s.n} still shows with its foot at ${ly1.toFixed(0)} px, under the console's sheet, whose edge stands at ${sheetY.toFixed(0)} px`);
      for (const o of seals) {
        if (o === s) continue;
        const [ox0, ox1, oy0, oy1] = o.box;
        if (lx1 <= ox0 || lx0 >= ox1) continue; // no horizontal overlap, no conflict
        // Clear space between the label and the other seal, above or below it.
        const gap = oy0 >= ly0 ? oy0 - ly1 : ly0 - oy1;
        if (gap < worst) { worst = gap; at = `${layout} p ${p.toFixed(3)}: label ${s.n} to seal ${o.n}`; }
        const need = narrow ? CLEAR_N : CLEAR;
        if (gap < need) fails.push(`${layout} p ${p.toFixed(3)}: label ${s.n} sits ${gap.toFixed(1)} px from seal ${o.n}'s rim, under the ${need} px asked for`);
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
// The handoff. From round 28 (review 17, finding 4: the chain's words left by p 0.645 and the tamper's arrived from 0.69,
// about 225 px of scroll with no words on the stage) one beat's words hand straight to the next: once the first beat has
// shown, no stretch of more than WORDLESS px of scroll (at 900 px a screen, the run being five screens) passes with no
// beat above SHOWN before another arrives; and the chain breaks (tamper at 0.5) only once the tamper's words are whole,
// so entry 3 never flips under a heading still fading in.
const WORDLESS = 45, WHOLE = 0.95;
{
  let seen = false, run = 0, longest = 0, longAt = null, flip = null;
  for (let p = 0; p <= 1.0001; p += 0.0025) {
    const m = moodAt(manifest.mood, p);
    if (flip === null && (m.tamper ?? 0) >= 0.5) flip = p;
    if (Object.values(BEAT_KEY).some((k) => (m[k] ?? 0) > SHOWN)) { if (run > longest) { longest = run; longAt = p; } seen = true; run = 0; }
    else if (seen) run += 0.0025 * 5 * 900;
  }
  if (longest > WORDLESS) fails.push(`the stage shows no words for ${longest.toFixed(0)} px of scroll before p ${longAt.toFixed(4)}, over the ${WORDLESS} px allowed between beats`);
  const whole = flip === null ? null : moodAt(manifest.mood, flip).b3 ?? 0;
  if (whole !== null && whole < WHOLE) fails.push(`the chain breaks at p ${flip.toFixed(4)} with the tamper's words at ${(whole * 100).toFixed(0)} percent, under the ${WHOLE * 100} asked for`);
  // From round 29 the lines that name the break follow the scroll, not a clock (review 18, finding 4: a 0.4 s fade left
  // them blank under a caption already reading BROKEN). Their opacity must be read from --tamper with no transition, and
  // be at WHOLE by the scroll position where entry 3 turns (tamper 0.5, when the caption reads BROKEN), so no frame
  // shows the caption over a blank column.
  // From round 30 every line of the tamper's body follows the break, the one that says entry 3 now reads Allowed as well
  // as the three that name the break, and none of them stands above READABLE for more than LAG px of scroll before entry 3
  // turns (review 19, finding 4: round 29's lines were whole from p 0.6935 while seal 3 still read HELD up to 0.70,
  // about 30 px, because the break sat in the slow tail of an eased curve).
  // From round 33 the words of the break and their heading turn in over the last few pixels of scroll before entry 3
  // turns, so they arrive with the break: review 22 (finding 6) still caught round 32's heading and lines readable about
  // 5 px ahead of the face, which a strip taken in motion stretches to some 20 px of copy over a face reading HELD.
  const READABLE = 0.5, LAG = 3;
  const rule = css.match(/\.beat\[data-beat="tamper"\] \.beat-body p \{([^}]*)\}/g)?.join(' ') ?? '';
  const k = rule.match(/\(var\(--tamper, 0\) - (0?\.\d+)\) \* (\d+(?:\.\d+)?)/);
  if (!k || /transition/.test(rule)) fails.push(`css/site.css: the tamper's body lines are not tied to --tamper without a transition, so a fast scroll shows the words of the break over an unbroken face or BROKEN over a blank column`);
  else {
    const lit = (p) => Math.min(1, Math.max(0, ((moodAt(manifest.mood, p).tamper ?? 0) - +k[1]) * +k[2]));
    let at = null, from = null, readable = null;
    for (let p = 0; p <= 1.0001; p += 0.0001) {
      if (from === null && lit(p) > 0) from = p;
      if (readable === null && lit(p) >= READABLE) readable = p;
      if ((moodAt(manifest.mood, p).tamper ?? 0) >= 0.5) { at = p; break; }
    }
    const shown = Math.min(1, Math.max(0, (0.5 - +k[1]) * +k[2]));
    if (shown < WHOLE) fails.push(`the lines that name the break are at ${(shown * 100).toFixed(0)} percent when entry 3 turns at p ${at?.toFixed(4)}, under the ${WHOLE * 100} asked for`);
    const lag = at === null || readable === null ? 0 : (at - readable) * 5 * 900;
    if (lag > LAG) fails.push(`the words of the break are readable from p ${readable.toFixed(4)}, ${lag.toFixed(0)} px of scroll before entry 3 turns at p ${at.toFixed(4)}, over the ${LAG} px allowed: the copy says Broken over a face that still reads HELD`);
    // From round 32 the tamper's heading keeps the same lockstep as its body, so a frame caught mid-scroll never shows the
    // heading whole over faint lines and a face still reading HELD (review 21, finding 4: the heading rose over 27 px of
    // scroll and the body over 9, and the chain strip caught the gap).
    let head = null;
    for (let p = 0; p <= 1.0001 && head === null; p += 0.0001) if ((moodAt(manifest.mood, p)[BEAT_KEY.tamper] ?? 0) >= READABLE) head = p;
    const headLag = at === null || head === null ? 0 : (at - head) * 5 * 900;
    if (headLag > LAG) fails.push(`the tamper's heading is readable from p ${head.toFixed(4)}, ${headLag.toFixed(0)} px of scroll before entry 3 turns at p ${at.toFixed(4)}, over the ${LAG} px allowed: the heading stands whole over faint lines and a face that still reads HELD`);
    console.log(`words: the tamper's heading is readable ${headLag.toFixed(1)} px before the turn`);
    // From round 34 entry 3's copper keeps the same lockstep (review 23, finding 6: it rose over p 0.70 to 0.711, after
    // the caption read BROKEN and the words stood whole): the shader's heat starts no earlier than the tamper's lines and
    // is whole by tamper 0.5, and at that moment its front already covers the hub out to the inner groove.
    const scene = readFileSync(process.env.SCENE ?? new URL('../src/seal/scene.js', import.meta.url), 'utf8');
    const heat = scene.match(/smoothstep\((0?\.\d+), (0?\.\d+), temper\)/), front = scene.match(/float front = mix\((\d*\.\d+), /);
    const fade = scene.match(/smoothstep\(front - (\d*\.\d+), front, ring\)/), hub = +(scene.match(/HUB_EDGE = (\d*\.\d+)/)?.[1] ?? NaN);
    if (!heat || !front || !fade || !(hub > 0)) fails.push('src/seal/scene.js: entry 3\'s heat, its front or the hub\'s edge could not be read');
    else {
      const [h0, h1] = [+heat[1], +heat[2]], reach = +front[1] - +fade[1];
      if (h0 < +k[1] - 1e-9) fails.push(`src/seal/scene.js: entry 3's copper starts at tamper ${h0}, ahead of the tamper's lines at ${k[1]}: the face colours before it turns`);
      if (h1 > 0.5 + 1e-9) fails.push(`src/seal/scene.js: entry 3's copper is whole only at tamper ${h1}, after the face turns at 0.5 under a caption reading BROKEN`);
      if (reach < hub - 1e-9) fails.push(`src/seal/scene.js: as the face turns, entry 3's copper is whole only to radius ${reach.toFixed(3)}, inside the hub's edge at ${hub}`);
      console.log(`words: entry 3's copper comes up over tamper ${h0} to ${h1} and is whole to radius ${reach.toFixed(2)} as the face turns (the hub's edge ${hub})`);
    }
    console.log(`words: the tamper's body comes in from p ${from?.toFixed(4)}, is readable from p ${readable?.toFixed(4)} (${lag.toFixed(1)} px before the turn) and stands at ${(shown * 100).toFixed(0)} percent when entry 3 turns at p ${at?.toFixed(4)}`);
  }
  console.log(`words: the longest stretch between beats ${longest.toFixed(0)} px of scroll; the chain breaks at p ${flip?.toFixed(4)} with the tamper's words at ${whole === null ? 'n/a' : `${(whole * 100).toFixed(0)} percent`}`);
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
// From round 28 the stage went wholly dark once the sheet covered a quarter of the screen (review 17, finding 1: at a
// tenth of their light the seals showed as faint crescents at the sheet's edge). Review 19 (finding 1) read that dark as
// an empty stage the sheet never rose over, so from round 30 the chain keeps KEPT of its light until the sheet has covered
// the whole screen, the stage's ground turns to the page's own (mood.ground) so the sheet's edge meets no step, and the
// stage's words leave WORDS_CLEAR px ahead of the sheet's edge (its captions, in the chain's check above, before it):
// the sheet rises over lit seals and over nothing written.
const EMPTY = 0.5, ENTERED = 0.1, FALL_MAX = 4, KEPT = 0.9, HEAD_IN = 0.08;
const fallRule = css.match(/\+ \.chapter--gate::before \{[^}]*height: (\d+(?:\.\d+)?)svh/);
const fallH = fallRule ? +fallRule[1] : 0;
// The sheet is at least as tall as the stretch of stage it lies over, or the stage shows beneath it: round 26's sheet was
// about 785 px tall at 1440x900 after a break, and the captions stood under the console as the stage unpinned.
const heights = [...css.matchAll(/\+ \.chapter--gate \{[^}]*min-height: (\d+(?:\.\d+)?)svh/g)].map((m) => +m[1]);
const lit0 = moodAt(manifest.mood, 0.75).key; // the broken chain's light, while it stands (round 28: held from 0.70 to 0.805)
if (fallH > FALL_MAX) fails.push(`css/site.css: the sheet's fall is ${fallH}svh deep, over the ${FALL_MAX}svh shadow asked for; a deeper skirt erases the seals and leaves their rims floating (review 12)`);
for (const layout of ['wide', 'narrow']) {
  const narrow = layout === 'narrow', margin = marginOf(narrow), H = narrow ? 844 : 900;
  let emptiest = null;
  for (let p = 0.8; p <= 1.0001; p += 0.0025) {
    const top = 600 - margin - 500 * p, lit = moodAt(manifest.mood, p).key / lit0;
    const cover = Math.min(1, Math.max(0, (100 - top) / 100));
    if (emptiest === null || Math.max(lit, cover) < emptiest.v) emptiest = { v: Math.max(lit, cover), at: `p ${p.toFixed(4)}, seals at ${(lit * 100).toFixed(0)} percent, sheet over ${(cover * 100).toFixed(0)} percent` };
    if (cover < 1 && lit < KEPT) fails.push(`${layout} p ${p.toFixed(4)}: the seals are down to ${(lit * 100).toFixed(0)} percent of their light with the sheet over only ${(cover * 100).toFixed(0)} percent of the screen, so the stage empties before the sheet covers the chain`);
    // The tamper's words drift down 3svh as they fade (css/site.css), so their foot is read with that drift.
    const m = moodAt(manifest.mood, p), sheetY = H * sheetTop(p, narrow) / 100;
    for (const k of Object.values(BEAT_KEY)) {
      const b = m[k] ?? 0;
      if (b <= SHOWN) continue;
      const foot = Math.max(...lines[layout][k].map((l) => l[3])) + (k === 'b3' ? (1 - b) * 0.03 * H : 0);
      if (foot > sheetY - WORDS_CLEAR) fails.push(`${layout} p ${p.toFixed(4)}: the ${k} words still show at ${(b * 100).toFixed(0)} percent with their foot at ${foot.toFixed(0)} px, within ${WORDS_CLEAR} px of the console's sheet, whose edge stands at ${sheetY.toFixed(0)} px`);
    }
    if (lit < EMPTY && cover < ENTERED) fails.push(`${layout} p ${p.toFixed(4)}: the screen stands empty, the seals at ${(lit * 100).toFixed(0)} percent of their light and the sheet over ${(cover * 100).toFixed(0)} percent of the screen`);
    // From round 31 every word of the stage is gone before the gate's heading can enter, so two chapters never share a
    // screen (review 20, finding 1: the tamper's words stood over "Run the gate, then break it" from about p 0.84). The
    // heading's top sits 112 px under the sheet's edge at 1440x900 and 72 px at 390x844, HEAD_IN of the shorter screen.
    const said = Object.values(BEAT_KEY).concat('labels').filter((k) => (m[k] ?? 0) > SHOWN);
    if (cover > HEAD_IN && said.length) fails.push(`${layout} p ${p.toFixed(4)}: the stage's ${said.join(', ')} words still show with the sheet over ${(cover * 100).toFixed(1)} percent of the screen, where the gate's heading enters`);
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
// The handoffs. From round 31 no stretch of the stage before the sheet stands with its strongest words (the hero's lines,
// or any beat's) under half strength for more than TROUGH px of scroll: review 20 (finding 4) read 90 to 110 px of empty
// or faint copy at each handoff of round 30, whose beats ran out and in over 0.02 of progress each. From round 38 each
// beat leaves and the next arrives over 0.0015 of progress (about 7 px of scroll), the next starting a pixel before the
// last has gone, so no stop inside a handoff holds a ghost of either line or an empty stage for more than one step of a
// slow scroll (review 27, finding 6: round 37 ran 27 px under half strength at each handoff, read as ghost copy and
// troughs). Neither a crossfade (two headlines over each other, review 13) nor a trough.
const TROUGH = 10;
for (const [layout, H] of [['wide', 900], ['narrow', 844]]) {
  let from = null, longest = 0, at = '';
  for (let p = 0; p <= 0.8001; p += 0.0005) {
    const m = moodAt(manifest.mood, p), w = Math.max(m.hero ?? 0, ...Object.values(BEAT_KEY).map((k) => m[k] ?? 0));
    if (w < 0.5 && p < 0.8) { from ??= p; continue; }
    if (from === null) continue;
    const px = (p - from) * 5 * H, here = `p ${from.toFixed(4)} to ${p.toFixed(4)}`;
    if (px > longest) { longest = px; at = here; }
    if (px > TROUGH) fails.push(`${layout} ${here}: the stage's words stand under half strength for ${px.toFixed(0)} px of scroll, over the ${TROUGH} px allowed`);
    from = null;
  }
  console.log(`${layout}: the longest handoff under half strength runs ${longest.toFixed(0)} px of scroll (${at})`);
}
// The chapters at rest. From round 32 no diagram's dashed ring comes back to the same look 4 s later, so two looks at a
// resting chapter find every ring turned (review 21, finding 5: on a 6 s turn the r 20 ring moved 6.98 dash periods in
// 4 s and read as still). Each ring must sit at least RING_OFF of a dash period from a whole number.
const RING_OFF = 0.2;
{
  const spin = css.match(/\.diagram \.ring \{ animation: ring (\d+(?:\.\d+)?)s linear infinite; \}/);
  const dash = css.match(/\.diagram \.ring \{[^}]*stroke-dasharray: (\d+(?:\.\d+)?) (\d+(?:\.\d+)?);/);
  const radii = [...html.matchAll(/<circle class="ring"[^>]* r="(\d+(?:\.\d+)?)"/g)].map((m) => +m[1]);
  if (!spin || !dash || !radii.length) fails.push('css/site.css or index.html: the diagram rings, their turn or their dash could not be read');
  else {
    const period = +dash[1] + +dash[2], turns = 4 / +spin[1];
    for (const r of radii) {
      const n = (2 * Math.PI * r / period) * turns % 1, off = Math.min(n, 1 - n);
      if (off < RING_OFF) fails.push(`the r ${r} ring turns to within ${off.toFixed(2)} of a dash period of its own look every 4 s on a ${spin[1]} s turn, so a chapter at rest reads still`);
    }
    console.log(`rest: ${radii.length} rings on a ${spin[1]} s turn, the nearest ${Math.min(...radii.map((r) => { const n = (2 * Math.PI * r / period) * turns % 1; return Math.min(n, 1 - n); })).toFixed(2)} of a dash period from repeating in 4 s`);
  }
}

// The deal. From round 25 (review 14, finding 5) the chain fills its frame as it forms. From p 0.47, when seal 1 leaves
// the centre, until the chain's words leave, the side the row grows into (the right SIDE of a desk's screen, the bottom
// SIDE of a phone's) never stands without a seal at least half inside it for more than HALF_RUN px of scroll; no two captions start within
// APART of progress; and no caption is whole before its seal stands within DOCK units of its place in the row.
// Its place is where it stands at ROW, while the chain's words show: from round 34 a phone's columns spread apart as the
// camera draws back for the tamper (p 0.62 to 0.68), so the rule reads each seal's place before that move.
const HALF_RUN = 200, SIDE = 0.4, APART = 0.005, DOCK = 0.1, ROW = 0.62;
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
if (fails.length) { const all = [...new Set(fails)]; const max = +(process.env.FAIL_MAX ?? 40); for (const f of all.slice(0, max)) console.error('FAIL', f); if (all.length > max) console.error(`FAIL and ${all.length - max} more, ${all.length} in all`); process.exit(1); }
console.log(`PASS the chain fits: every seal in frame, every label at least ${CLEAR} px from another seal's rim (${CLEAR_N} on a phone, its foot ${FOOT_N} px above the bottom), every seal at least ${WORDS_CLEAR} px from the words beside it, the sheet covers the stage before it unpins, no frame stands empty, the chain fills its frame as it forms and each caption arrives with its own seal`);
