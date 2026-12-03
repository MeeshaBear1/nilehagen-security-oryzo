// scene.js: what the seal stage adds to the fathom engine. The engine moves the camera, the seals and the lights
// from media/seal/stage.json; this file lays the photographed mat under them, keeps each seal's shadow and label with
// it, cuts the engraving into the face with parallax, and rewrites entry 3 when the timeline says so. Everything here
// reads p through the manifest's mood, so it reverses.
const T = 0.3; // seal thickness, as in scripts/seal/build-seal.mjs
const RF = 0.96; // face radius, as in scripts/seal/build-seal.mjs
let mat, room, catcher, contact, three3 = null, steel3 = [], dim4 = [], heat, ground;
const pivots = [];
const labels = [...document.querySelectorAll('[data-seal-label]')];
const beats = document.querySelector('[data-stage="seal"]');

// The engraving is cut about 0.3 mm into the face (0.008 units). The colour map's alpha holds the cut as height, and
// this marches the view ray down into it, so the letters show their walls at an angle and the face keeps its outline.
function cutFace(m, uvSpan) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.pomScale = { value: 0.008 / uvSpan };
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying vec3 vPomView;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPomView = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform float pomScale;
varying vec3 vPomView;
vec2 pomParallax(vec2 uv) {
  vec3 v = normalize(vPomView);
  vec2 gx = dFdx(uv), gy = dFdy(uv);
  float layers = mix(28.0, 10.0, clamp(v.y, 0.0, 1.0));
  float step = 1.0 / layers, d = 0.0;
  // The march fades out as the face turns past grazing, where its long steps sparkled along the rim hashes; edge-on
  // the knurl carries the silhouette and the face is a sliver.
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
void main() {
  vec2 pomUv = pomParallax(vMapUv);
#define vMapUv pomUv
#define vNormalMapUv pomUv
#define vRoughnessMapUv pomUv
#define vMetalnessMapUv pomUv
#define vAnisotropyMapUv pomUv
`);
  };
  m.customProgramCacheKey = () => 'seal-face-pom';
  m.needsUpdate = true;
}

export function loaded({ THREE, scene, renderer }, slot, o) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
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
        // Entry 3 gets its own materials, so heating it leaves the others steel.
        g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); steel3.push([m.material, m.material.color.clone(), m.material.roughness]); } });
        three3 = { face: g.getObjectByName('seal-3-face'), rewritten: g.getObjectByName('seal-3-face-rewritten') };
        three3.rewritten.visible = false;
      }
      if (g.name === 'seal-4') {
        // Entry 4 is never reached once entry 3 breaks; it goes cold beside the break.
        g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); dim4.push([m.material, m.material.color.clone()]); } });
      }
      g.traverse((m) => {
        if (!m.isMesh || !/-face/.test(m.name)) return;
        for (const t of ['map', 'normalMap', 'roughnessMap', 'anisotropyMap']) if (m.material[t]) m.material[t].anisotropy = maxAniso;
        if (!m.material.userData.cut) { cutFace(m.material, slot.id === 'seal' ? 2 * RF : RF); m.material.userData.cut = true; }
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
  mat = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: a, alphaMap: edgeMap, toneMapped: false, transparent: true, depthWrite: false }));
  mat.position.set(ph.center[0], -0.002, ph.center[1]);
  mat.renderOrder = 1;
  catcher = new THREE.Mesh(geo, new THREE.ShadowMaterial({ color: 0x140a03, opacity: 0.5, depthWrite: false }));
  catcher.position.copy(mat.position);
  catcher.scale.set(1.6, 1, 1.6);
  catcher.receiveShadow = true;
  catcher.renderOrder = 2;
  scene.add(room, mat, catcher);
  heat = new THREE.Color('#8a3414'); // steel tempered past straw into a dark amber-red, from the accent family
  ground = scene.background?.clone();
}

const up = [0, 0, 0];
export function frame({ THREE, scene, camera, mood, key }) {
  if (!mat) return;
  mat.material.opacity = mood.mat;
  mat.visible = mood.mat > 0.001;
  room.material.color.setScalar(mood.room);
  // The room photo fades to the ground colour at its edges, so the background dims with it and no plane edge shows.
  if (ground) scene.background.copy(ground).multiplyScalar(mood.room);
  if (mood.envx != null) scene.environmentRotation.x = mood.envx * Math.PI / 180;
  catcher.material.opacity = mood.shadow;
  catcher.visible = mood.shadow > 0.001;
  // The cast shadow is tight while the seal sits on the mat and spreads and softens as it rises.
  if (key && mood.soft != null) key.shadow.radius = mood.soft;
  const s1 = pivots[0];
  if (contact && s1) {
    const h = Math.max(0, s1.position.y - 0.15);
    contact.position.set(s1.position.x, 0, s1.position.z);
    contact.scale.setScalar(1 + h * 0.9);
    contact.material.opacity = mood.contact / (1 + h * 3);
    contact.visible = mood.contact > 0.001;
  }
  // Entry 3 rewritten: its face now reads the new answer, and the steel darkens as if heated where the chain breaks.
  const t = mood.tamper ?? 0;
  if (three3) {
    three3.face.visible = t < 0.5;
    three3.rewritten.visible = t >= 0.5;
    for (const [m, c, r] of steel3) { m.color.copy(c).lerp(heat, t); m.roughness = r + 0.12 * t; }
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
  for (const k of ['hero', 'b1', 'b2', 'b3', 'labels']) beats.style.setProperty(`--${k}`, (mood[k] ?? 0).toFixed(3));
  beats.classList.toggle('is-broken', (mood.tamper ?? 0) >= 0.5);
}
