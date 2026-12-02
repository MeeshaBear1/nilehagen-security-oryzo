// stage.js: the fathom stage engine, vendored from slipway-marketplace packages/fathom/stage/stage.js (b7192e7,
// 2026-11-21) and extended for this build; the extension is offered back to the shelf in build/LOFT.md.
//
// Unchanged from the shelf: a tall section holds a sticky canvas, scroll progress inside it is mapped through a
// camera timeline (a pure function of progress, so the scroll reverses exactly), GLB slots are swapped by file,
// three.js loads only when the section is within a screen, reduced motion and no WebGL keep the poster, state is
// mirrored on window.__fathom.stage[id], and destroy() disposes everything.
//
// Added, all read from the manifest so a build changes data, not this file:
//   camera / tracks  may be { wide: [...], narrow: [...] }; narrow applies below `narrowBelow` (width / height).
//   tracks           { <object name>: keys } with keys [{ at, pos, rot (degrees, XYZ), ease? }]: objects move on the
//                    same pure timeline as the camera.
//   mood             { <name>: [[at, value, ease?], ...] }: scalars on the timeline (light, opacity, a swap).
//                    'key', 'rim' and 'env' drive the lights and the environment; the rest go to the hooks.
//   env              an equirectangular .hdr for reflections, with `envRotation` in degrees.
//   key / rim        directional lights { pos, color, shadow? }; one key light for every part, as the shelf asks.
//   slots[].after    the slot loads once progress first passes this value, so the first view stays light.
//   up, tone, exposure, shadows.
// Hooks (opts): setup(ctx) after the first slots load; loaded(ctx, slot, object) for each slot; frame(ctx) before each
// render; dom(p, mood, narrow) on every scroll, before and after the scene is live, for type and labels.

import { EASE } from './ease.js';

const clamp = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// One segment lookup for every timeline: returns [a, b, t] with t already eased, or the held end key.
function segment(keys, p, at = (k) => k.at, ease = (k) => k.ease) {
  const q = clamp(p);
  if (q <= at(keys[0])) return [keys[0], keys[0], 0];
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1], b = keys[k];
    if (q <= at(b)) return [a, b, (EASE[ease(b)] ?? EASE.linear)(at(b) > at(a) ? (q - at(a)) / (at(b) - at(a)) : 1)];
  }
  const z = keys[keys.length - 1];
  return [z, z, 0];
}

export function cameraAt(keys, p) {
  const [a, b, t] = segment(keys, p);
  return { pos: lerp3(a.pos, b.pos, t), target: lerp3(a.target, b.target, t), fov: lerp(a.fov, b.fov, t) };
}
export function trackAt(keys, p) {
  const [a, b, t] = segment(keys, p);
  return { pos: lerp3(a.pos, b.pos, t), rot: lerp3(a.rot ?? [0, 0, 0], b.rot ?? [0, 0, 0], t) };
}
export function moodAt(mood, p) {
  const out = {};
  for (const [name, keys] of Object.entries(mood ?? {})) {
    const [a, b, t] = segment(keys, p, (k) => k[0], (k) => k[2]);
    out[name] = lerp(a[1], b[1], t);
  }
  return out;
}
export const pick = (v, narrow) => (Array.isArray(v) || !v ? v : narrow ? v.narrow ?? v.wide : v.wide);

export function webglAvailable() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

export async function mountStage(root, opts = {}) {
  const base = new URL(root.dataset.manifest, location.href);
  const manifest = opts.manifest ?? await (await fetch(base)).json();
  const id = root.dataset.stage || 'stage';
  const s = ((window.__fathom ??= {}).stage ??= {})[id] = {
    progress: 0, camera: null, loaded: 0, slots: manifest.slots.length, drawn: 0,
    geometries: 0, textures: 0, peakGeometries: 0, peakTextures: 0, renderer: manifest.renderer ?? 'webgl2', state: 'poster',
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !webglAvailable()) {
    root.classList.add('is-still');
    s.state = 'still';
    return { destroy() {} };
  }

  const canvas = root.querySelector('canvas');
  let THREE, renderer, scene, camera, key, rim, raf = 0, near = false, dead = false, started = null, loader;
  const pending = [];
  const narrowNow = () => innerWidth / Math.max(1, innerHeight) < (manifest.narrowBelow ?? 0.75);
  const progress = () => { const r = root.getBoundingClientRect(), travel = r.height - innerHeight; return clamp(travel > 0 ? -r.top / travel : 0); };

  const size = () => {
    if (!renderer) return;
    const r = canvas.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)), false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.updateProjectionMatrix();
    draw();
  };

  const draw = () => {
    if (dead) return;
    const p = progress(), narrow = narrowNow(), mood = moodAt(manifest.mood, p);
    opts.dom?.(p, mood, narrow);
    root.dataset.progress = p.toFixed(4);
    for (const slot of pending) if (p >= slot.after && !slot.started) { slot.started = true; load(slot); }
    if (!renderer) { s.progress = p; return; }
    const c = cameraAt(pick(manifest.camera, narrow), p);
    camera.position.set(...c.pos);
    camera.lookAt(...c.target);
    if (camera.fov !== c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    for (const [name, keys] of Object.entries(manifest.tracks ?? {})) {
      const o = scene.getObjectByName(name);
      if (!o) continue;
      const tr = trackAt(pick(keys, narrow), p);
      o.position.set(...tr.pos);
      o.rotation.set(...tr.rot.map((d) => d * Math.PI / 180));
    }
    if (mood.key != null) key.intensity = mood.key;
    if (rim && mood.rim != null) rim.intensity = mood.rim;
    if (mood.env != null) scene.environmentIntensity = mood.env;
    opts.frame?.({ THREE, scene, camera, renderer, p, mood, narrow, root });
    renderer.render(scene, camera);
    const m = renderer.info.memory;
    Object.assign(s, { progress: p, camera: c, drawn: s.drawn + 1, geometries: m.geometries, textures: m.textures });
    s.peakGeometries = Math.max(s.peakGeometries, m.geometries);
    s.peakTextures = Math.max(s.peakTextures, m.textures);
    root.classList.add('is-drawn');
  };

  const place = (slot, o) => {
    o.name = slot.id;
    if (slot.position) o.position.set(...slot.position);
    if (slot.rotation) o.rotation.set(...slot.rotation);
    if (slot.scale != null) o.scale.setScalar(slot.scale);
    scene.add(o);
    s.loaded++;
    opts.loaded?.({ THREE, scene, renderer, manifest, root }, slot, o);
  };
  const load = (slot) => loader.loadAsync(new URL(slot.src, base).href).then((g) => { if (!dead) { place(slot, g.scene); draw(); } })
    .catch((e) => { s.error = String(e); });

  const light = (L) => {
    const d = new THREE.DirectionalLight(L.color ?? '#fff4e6', L.intensity ?? 2);
    d.position.set(...L.pos);
    if (L.target) d.target.position.set(...L.target);
    if (L.shadow && manifest.shadows) {
      d.castShadow = true;
      const sc = d.shadow.camera, b = L.shadow.box ?? 4;
      Object.assign(sc, { left: -b, right: b, top: b, bottom: -b, near: 0.1, far: L.shadow.far ?? 40 });
      d.shadow.mapSize.set(L.shadow.size ?? 2048, L.shadow.size ?? 2048);
      d.shadow.radius = L.shadow.radius ?? 6;
      d.shadow.bias = L.shadow.bias ?? -0.0004;
      d.shadow.normalBias = L.shadow.normalBias ?? 0.01;
    }
    scene.add(d, d.target);
    return d;
  };

  const start = async () => {
    THREE = await import('three');
    const [{ GLTFLoader }, hdr] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      manifest.env ? import('three/addons/loaders/HDRLoader.js') : null,
    ]);
    if (dead) return;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (manifest.tone === 'aces') renderer.toneMapping = THREE.ACESFilmicToneMapping;
    if (manifest.tone === 'neutral') renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = manifest.exposure ?? 1;
    if (manifest.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
    scene = new THREE.Scene();
    if (manifest.background) scene.background = new THREE.Color(manifest.background);
    const L = { pos: [3, 5, 4], color: '#fff4e6', intensity: 2.2, ...manifest.key };
    key = light(L);
    if (manifest.rim) rim = light(manifest.rim);
    if (manifest.ambient) scene.add(new THREE.HemisphereLight(manifest.ambient.sky, manifest.ambient.ground, manifest.ambient.intensity));
    camera = new THREE.PerspectiveCamera(pick(manifest.camera, narrowNow())[0].fov, 1, 0.05, 500);
    if (manifest.up) camera.up.set(...manifest.up);
    if (hdr) {
      const t = await new hdr.HDRLoader().loadAsync(new URL(manifest.env, base).href);
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromEquirectangular(t).texture;
      scene.environmentRotation.set(...(manifest.envRotation ?? [0, 0, 0]).map((d) => d * Math.PI / 180));
      t.dispose(); pm.dispose();
    }
    loader = new GLTFLoader();
    for (const slot of manifest.slots) {
      if (slot.after > 0) { pending.push(slot); continue; }
      const g = await loader.loadAsync(new URL(slot.src, base).href);
      if (dead) return;
      place(slot, g.scene);
    }
    await opts.setup?.({ THREE, scene, renderer, camera, manifest, base, root });
    s.state = 'live';
    root.classList.add('is-live');
    size();
  };

  const onScroll = () => { if (near && !raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  const io = new IntersectionObserver((es) => {
    near = es.some((e) => e.isIntersecting);
    if (near && !started) started = start().catch((e) => { s.state = 'error'; s.error = String(e); root.classList.add('is-still'); });
    if (near) onScroll();
  }, { rootMargin: '100% 0px' });
  io.observe(root);
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  window.__fathom.redraw = draw;

  return {
    ready: () => started,
    destroy() {
      dead = true;
      io.disconnect(); ro.disconnect();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
      scene?.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat().filter(Boolean)) {
          for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
          m.dispose();
        }
      });
      scene?.environment?.dispose();
      if (renderer) {
        const m = renderer.info.memory;
        Object.assign(s, { geometries: m.geometries, textures: m.textures, state: 'disposed' });
        renderer.dispose();
        renderer.forceContextLoss?.();
      }
      root.classList.remove('is-live', 'is-drawn');
    },
  };
}
