// scene.js: what the seal stage adds to the fathom engine. The engine moves the camera, the seals and the lights
// from media/seal/stage.json; this file lays the photographed mat under them, keeps each seal's shadow and label with
// it, cuts the engraving into the face with parallax, lets the photograph's own shadow fall across the seal, drops the
// mat away out of focus as the seal lifts, and tempers entry 3 when the timeline says so. Everything here reads p
// through the manifest's mood, so it reverses.
const T = 0.3; // seal thickness, as in scripts/seal/build-seal.mjs
const RF = 0.96; // face radius, as in scripts/seal/build-seal.mjs
const DROP = 2.6; // how far the mat falls away below the seal as it lifts, in units
let mat, room, catcher, contact, three3 = null, steel3 = [], dim4 = [], heat, glow, ground, U = null;
const patched = new WeakSet(); // a clone copies userData but not the shader patch, so this tracks the material itself
const pivots = [];
const labels = [...document.querySelectorAll('[data-seal-label]')];
const beats = document.querySelector('[data-stage="seal"]');

// The photograph's shadow. The window frame above the desk throws a hard edge across the mat from the upper right to
// the lower left (img/plate-3600.webp: it crosses pixel (2675, 1450) and runs 1.045 pixels left for every pixel down).
// On the stage that line lies at x + 1.045 z = 6.292, and the side toward +x is in shade. A point on a seal is in that
// shade when the line from it toward the sun meets the mat on the shaded side, so the lower right of the rim, which
// sits at the line's edge, falls into it as the photograph says it must. Normalised: n.(x, z) + c, positive in shade.
const SHADE = { nx: 1 / Math.hypot(1, 1.045), nz: 1.045 / Math.hypot(1, 1.045), c: -6.292 / Math.hypot(1, 1.045), pen: 0.035 };

// One shader patch for every seal material: the plate's shadow on its light, and, on a face, the engraving cut in with
// parallax. The face's colour map alpha holds the cut as height (0.008 units deep, about 0.3 mm), and the view ray
// marches down into it, so the letters show their walls at an angle and the face keeps its outline.
function patch(m, uvSpan) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    let vs = sh.vertexShader.replace('void main() {', `varying vec3 vShadeWorld;\n${uvSpan ? 'varying vec3 vPomView;\n' : ''}void main() {`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    if (uvSpan) vs = vs.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPomView = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position;');
    sh.vertexShader = vs;
    const shade = `uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
varying vec3 vShadeWorld;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
`;
    const pom = uvSpan ? `uniform float pomScale;
varying vec3 vPomView;
vec2 pomParallax(vec2 uv) {
  vec3 v = normalize(vPomView);
  vec2 gx = dFdx(uv), gy = dFdy(uv);
  float layers = mix(28.0, 10.0, clamp(v.y, 0.0, 1.0));
  float step = 1.0 / layers, d = 0.0;
  // The march fades out as the face turns past grazing, where its long steps sparkled along the rim hashes.
  float depth = pomScale * smoothstep(0.1, 0.4, v.y);
  vec2 duv = v.xz / max(v.y, 0.2) * depth * step, cur = uv;
  float h = 1.0 - textureGrad(map, cur, gx, gy).a;
  for (int i = 0; i < 32; i++) {
    if (d >= h || float(i) >= layers) break;
    cur -= duv; d += step; h = 1.0 - textureGrad(map, cur, gx, gy).a;
  }
  vec2 prev = cur + duv;
  float after = h - d, before = (1.0 - textureGrad(map, prev, gx, gy).a) - d + step;
  return mix(cur, prev, clamp(after / (after - before + 1e-5), 0.0, 1.0));
}
` : '';
    const head = uvSpan ? `void main() {
  vec2 pomUv = pomParallax(vMapUv);
#define vMapUv pomUv
#define vNormalMapUv pomUv
#define vRoughnessMapUv pomUv
#define vMetalnessMapUv pomUv
#define vAnisotropyMapUv pomUv
#define vEmissiveMapUv pomUv
` : 'void main() {';
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', shade + pom + head)
      // In the window's shadow only the room's own light reaches the steel: the sun is gone, and what the polish
      // reflects is the dim side of the room.
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.62 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
  }`);
    if (uvSpan) sh.uniforms.pomScale = { value: 0.008 / uvSpan };
  };
  m.customProgramCacheKey = () => (uvSpan ? 'seal-face-shade' : 'seal-body-shade');
  m.needsUpdate = true;
}

export function loaded({ THREE, scene, renderer, manifest }, slot, o) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  if (!U) {
    U = { shadeK: { value: 1 }, shadeLine: { value: new THREE.Vector4(SHADE.nx, SHADE.nz, SHADE.c, SHADE.pen) }, shadeSun: { value: new THREE.Vector3(0, 1, 0) }, shadeY: { value: 0 } };
    const k = manifest.key, d = new THREE.Vector3(...k.pos).sub(new THREE.Vector3(...k.target)).normalize();
    U.shadeSun.value.copy(d);
  }
  for (const g of [...o.children]) {
    if (/^seal-\d$/.test(g.name)) {
      const pivot = new THREE.Object3D();
      pivot.name = `${g.name}-pivot`;
      g.position.set(0, -T / 2, 0);
      pivot.add(g);
      scene.add(pivot);
      // three.js draws back faces into the shadow map by default, and the faces and lathes are open surfaces, so only
      // a thin ring of the seal would cast. Both sides cast; the seal receives no shadow, so there is no acne to see.
      g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.material.shadowSide = THREE.DoubleSide; } });
      pivots[+g.name.slice(5) - 1] = pivot;
      if (g.name === 'seal-3') {
        // Entry 3 gets its own materials, so tempering it leaves the others steel. The face glows through its own
        // colour map, so the struck face shines and the cut letters stay dark: the relief reads while it is hot.
        g.traverse((m) => {
          if (!m.isMesh) return;
          m.material = m.material.clone();
          if (m.material.map) m.material.emissiveMap = m.material.map;
          steel3.push([m.material, m.material.color.clone(), m.material.roughness]);
        });
        three3 = { face: g.getObjectByName('seal-3-face'), rewritten: g.getObjectByName('seal-3-face-rewritten') };
        three3.rewritten.visible = false;
      }
      if (g.name === 'seal-4') {
        // Entry 4 is never reached once entry 3 breaks; it goes cold beside the break.
        g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); dim4.push([m.material, m.material.color.clone()]); } });
      }
      g.traverse((m) => {
        if (!m.isMesh || patched.has(m.material)) return;
        const face = /-face/.test(m.name);
        if (face) for (const t of ['map', 'normalMap', 'roughnessMap', 'anisotropyMap']) if (m.material[t]) m.material[t].anisotropy = maxAniso;
        patch(m.material, face ? (slot.id === 'seal' ? 2 * RF : RF) : 0);
        patched.add(m.material);
      });
    } else if (g.name === 'contact') {
      contact = g;
      contact.renderOrder = 2;
    }
  }
}

export async function setup({ THREE, scene, renderer, manifest, base }) {
  const tl = new THREE.TextureLoader();
  const ph = manifest.photo;
  const [a, b, noise] = await Promise.all([tl.loadAsync(ph.mat), tl.loadAsync(ph.room), tl.loadAsync(new URL(ph.noise, base).href)]);
  for (const t of [a, b]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
  noise.minFilter = noise.magFilter = THREE.NearestFilter;
  noise.generateMipmaps = false;
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  const geo = new THREE.PlaneGeometry(...ph.size).rotateX(-Math.PI / 2);
  // The room: the desk beyond the mat, far out of focus. Its gradient is dithered with blue noise after the colour
  // conversion, so the dark falls off smoothly on an 8-bit screen instead of in steps.
  const roomMat = new THREE.MeshBasicMaterial({ map: b, toneMapped: false });
  roomMat.onBeforeCompile = (sh) => {
    sh.uniforms.blueNoise = { value: noise };
    sh.fragmentShader = 'uniform sampler2D blueNoise;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
      'gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);');
  };
  room = new THREE.Mesh(geo, roomMat);
  room.position.set(4.4, -0.004, -1.2);
  room.scale.set(1.7, 1, 1.7);
  // The plate: the photograph, at the scale of the mat's own centimetre grid, fading into the room at its edges.
  const E = 64, edge = new Uint8Array(E * E * 4);
  for (let y = 0; y < E; y++) for (let x = 0; x < E; x++) {
    const d = Math.min(x, E - 1 - x, y, E - 1 - y) / (E - 1), v = Math.min(1, d / 0.05);
    edge.fill(Math.round(v * v * (3 - 2 * v) * 255), (y * E + x) * 4, (y * E + x) * 4 + 4);
  }
  const edgeMap = new THREE.DataTexture(edge, E, E);
  edgeMap.magFilter = edgeMap.minFilter = THREE.LinearFilter;
  edgeMap.needsUpdate = true;
  // As the seal lifts the mat falls away and goes out of focus: nine taps on a disc, read from a softer mip, widen
  // with mood 'blur' the way a lens focused on the rising seal loses the surface behind it.
  const matMat = new THREE.MeshBasicMaterial({ map: a, alphaMap: edgeMap, toneMapped: false, transparent: true, depthWrite: false });
  const blur = { value: 0 };
  matMat.onBeforeCompile = (sh) => {
    sh.uniforms.matBlur = blur;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform float matBlur;
vec4 matSample(vec2 uv) {
  if (matBlur < 0.001) return texture2D(map, uv);
  float r = matBlur * 0.011, bias = matBlur * 3.2;
  vec4 s = texture2D(map, uv, bias);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398 + 0.3927;
    s += texture2D(map, uv + vec2(cos(a), sin(a) * 1.333) * r, bias);
  }
  return s / 9.0;
}
void main() {`).replace('#include <map_fragment>', '#ifdef USE_MAP\n  diffuseColor *= matSample(vMapUv);\n#endif');
  };
  matMat.userData.blur = blur;
  mat = new THREE.Mesh(geo, matMat);
  mat.position.set(ph.center[0], -0.002, ph.center[1]);
  mat.renderOrder = 1;
  // The seal's cast shadow takes the colour of the photograph's own shadow on the mat (sampled at 2700, 1900).
  catcher = new THREE.Mesh(geo, new THREE.ShadowMaterial({ color: 0x0c1b1d, opacity: 0.5, depthWrite: false }));
  catcher.position.copy(mat.position);
  catcher.scale.set(1.6, 1, 1.6);
  catcher.receiveShadow = true;
  catcher.renderOrder = 2;
  scene.add(room, mat, catcher);
  // Entry 3 tempered: steel taken past straw to an amber bronze. Both colours come from the page's own tokens: the
  // metal is the accent (the "Entry 3 broken" label under it) warmed toward the fail red, which gives the highlights
  // their copper, and held at about two thirds so the reflections stay darker than the label; the face glows faintly
  // in the accent itself. The glow is kept low so the struck letters still read by the key light, not by the glow.
  const token = (name, fallback) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);
  glow = token('--accent', '#f9ad26');
  heat = glow.clone().lerp(token('--fail', '#ff9c8a'), 0.3).multiplyScalar(0.66);
  ground = scene.background?.clone();
}

const up = [0, 0, 0];
export function frame({ THREE, scene, camera, mood, key }) {
  if (!mat) return;
  const drop = mood.drop ?? 0, y = -0.002 - DROP * drop;
  mat.material.opacity = mood.mat;
  mat.visible = mood.mat > 0.001;
  mat.position.y = y;
  catcher.position.y = y + 0.001;
  room.position.y = -0.004 - DROP * drop;
  mat.material.userData.blur.value = mood.blur ?? 0;
  room.material.color.setScalar(mood.room);
  // The room photo fades to the ground colour at its edges, so the background dims with it and no plane edge shows.
  if (ground) scene.background.copy(ground).multiplyScalar(mood.room);
  if (mood.envx != null) scene.environmentRotation.x = mood.envx * Math.PI / 180;
  catcher.material.opacity = mood.shadow;
  catcher.visible = mood.shadow > 0.001;
  if (U) { U.shadeK.value = mood.gobo ?? 0; U.shadeY.value = y; }
  // The cast shadow is tight while the seal sits on the mat and spreads and softens as it rises.
  if (key && mood.soft != null) key.shadow.radius = mood.soft;
  const s1 = pivots[0];
  if (contact && s1) {
    const h = Math.max(0, s1.position.y - 0.15);
    contact.position.set(s1.position.x, y + 0.002, s1.position.z);
    contact.scale.setScalar(1 + h * 0.9);
    contact.material.opacity = mood.contact / (1 + h * 3);
    contact.visible = mood.contact > 0.001;
  }
  // Entry 3 rewritten: its face now reads the new answer, and the steel tempers where the chain breaks.
  const t = mood.tamper ?? 0;
  if (three3) {
    three3.face.visible = t < 0.5;
    three3.rewritten.visible = t >= 0.5;
    // The glow dies with the light (mood.lit), so the seal does not shine on after the chain has gone dark.
    const lit = mood.lit ?? 1;
    for (const [m, c, r] of steel3) {
      m.color.copy(c).lerp(heat, t);
      m.roughness = r + 0.08 * t;
      m.emissive.copy(glow).multiplyScalar((m.emissiveMap ? 0.2 : 0.05) * t * lit);
    }
  }
  for (const [m, c] of dim4) m.color.copy(c).multiplyScalar(1 - 0.45 * t);
  // Labels sit under each seal, placed from the camera so they follow the seal on screen.
  const v = new THREE.Vector3(), camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  up[0] = camUp.x; up[1] = camUp.y; up[2] = camUp.z;
  labels.forEach((el, i) => {
    const pv = pivots[i];
    if (!pv) { el.style.opacity = '0'; return; }
    v.copy(pv.position).addScaledVector(camUp, -1.18).project(camera);
    el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, 0)`;
    el.style.opacity = '';
  });
}

// Type and labels follow the same timeline before the scene is live, so a fast scroll never shows stale words.
export function dom(p, mood) {
  if (!beats) return;
  for (const k of ['hero', 'b1', 'b2', 'b3', 'labels', 'mat']) beats.style.setProperty(`--${k}`, (mood[k] ?? 0).toFixed(3));
  beats.classList.toggle('is-broken', (mood.tamper ?? 0) >= 0.5);
}
