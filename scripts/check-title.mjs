// check-title.mjs: the first screen's headline stops short of seal 1 on every desktop screen from 1024 by 768 up.
// The headline's size and the gutter are read from css/site.css and worked out per screen the way the browser does.
// Its longest line runs INK em: measured in the page with a Range over the text on 2026-12-04 (539 px of ink at
// 70.56 px type), so a new headline means a new measure. Seal 1's left rim is projected with the engine's own camera
// and track at progress 0. Run by npm run check; CSS=<file> reads another stylesheet, to show an old rule failing.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { cameraAt, trackAt, pick } from '../src/fathom/stage.js';

const INK = 7.64, GAP = 16;
const SIZES = ['1024x768', '1280x800', '1280x1024', '1366x768', '1440x900', '1536x864', '1680x1050', '1920x1080', '2560x1440'];
const m = JSON.parse(readFileSync(new URL('../media/seal/stage.json', import.meta.url)));
const css = readFileSync(process.env.CSS ?? new URL('../css/site.css', import.meta.url), 'utf8');
const rule = css.match(/^\.stage-title \{[^}]*\}/m)?.[0];
const size = rule?.match(/font-size:\s*([^;]+);/)?.[1], gutter = css.match(/--gutter:\s*([^;]+);/)?.[1];
if (!size || !gutter) { console.log('check-title: no .stage-title font-size or --gutter in the stylesheet'); process.exit(2); }

// A CSS length expression in px for a W by H screen: vw, vh, rem, px, var(--gutter), clamp, min and max.
function px(expr, W, H) {
  const js = expr.replace(/var\(--gutter\)/g, `(${gutter})`)
    .replace(/(-?[\d.]+)vw/g, `($1*${W}/100)`).replace(/(-?[\d.]+)vh/g, `($1*${H}/100)`)
    .replace(/(-?[\d.]+)rem/g, '($1*16)').replace(/(-?[\d.]+)px/g, '$1');
  return Function('clamp', 'min', 'max', `return ${js}`)((a, b, c) => Math.max(a, Math.min(b, c)), Math.min, Math.max);
}

function rimLeft(W, H) {
  const narrow = W / H < m.narrowBelow;
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 500); cam.up.set(...m.up);
  const c = cameraAt(pick(m.camera, narrow), 0);
  cam.position.set(...c.pos); cam.fov = c.fov; cam.lookAt(...c.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const t = trackAt(pick(m.tracks['seal-1-pivot'], narrow), 0);
  let x0 = Infinity;
  for (let i = 0; i < 360; i++) {
    const a = i * Math.PI / 180;
    const q = new THREE.Vector3(t.pos[0] + Math.sin(a), t.pos[1] + 0.15, t.pos[2] + Math.cos(a)).project(cam);
    x0 = Math.min(x0, (q.x + 1) / 2 * W);
  }
  return x0;
}

const fails = [];
for (const s of SIZES) {
  const [W, H] = s.split('x').map(Number);
  const right = px(gutter, W, H) + INK * px(size, W, H), rim = rimLeft(W, H);
  if (rim - right < GAP) fails.push(`${s}: the headline ends at ${Math.round(right)} px and seal 1's rim starts at ${Math.round(rim)} px`);
}
if (fails.length) { console.log(`check-title: the headline runs into seal 1\n  ${fails.join('\n  ')}`); process.exit(1); }
console.log(`check-title: the headline clears seal 1 by ${GAP} px or more at ${SIZES.length} screen sizes`);
