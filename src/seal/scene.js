// scene.js: what the seal stage adds to the fathom engine. The engine moves the camera, the seals and the lights
// from media/seal/stage.json; this file lays the photographed mat under them as a lit plane that takes the seal's real
// shadow from the key light's shadow map, keeps each seal's label with it, turns the steel's highlight round the axis the
// way a lathe leaves it, lets the photograph's own window shadow fall across the seal, puts the desk light out as the
// seal lifts, and tempers entry 3 when the timeline says so. The engraving is geometry cut into the face in Blender
// (scripts/seal/seal.py), so it needs nothing here. Everything here reads p through the manifest's mood, so it reverses.
const T = 0.3; // seal thickness, as in scripts/seal/seal.py
const R = 1; // body radius, as in scripts/seal/seal.py
const DROP = 2.6; // how far the mat falls away below the seal as it lifts, in units
// The photograph's shade as a share of its sunlit value, per channel, in linear light: medians over pixel pairs either
// side of the window's edge in img/plate-3600.webp, 120 to 200 pixels out from it, so both sit clear of the penumbra and
// on the same stretch of mat. The shade is lit by the sky alone, so it is bluer than the sun. The seal's own shadow
// takes the same share, so where it meets the photograph's shadow the two are one shade.
const SHARE = [0.064, 0.069, 0.115];
// The mat's average colour in linear light, normalised to a luminance of one (img/plate-3600.webp, the mat's middle
// 2400 by 1800 pixels). What the steel reflects downward takes this tint while the desk light is on.
const BOUNCE = [0.76, 1.09, 0.8];
// The window's angular size as seen from the mat, as the tangent of its half-angle: a penumbra this many units wide
// for every unit between the seal and the mat. 0.09 gives the photograph's window edge its own softness.
const LIGHT = 0.09;
// The window's light on its own clock. Broken cloud drifts across the sun outside the window, so soft bands of shade
// travel across the mat and the desk beyond, and the key light on the steel dims and returns as each band passes the
// seal. CLOUD.depth is how much of the sun the thickest cloud takes, CLOUD.span the distance in scene units from one
// band to the next (the mat is 8.8 wide), CLOUD.period the seconds a band takes to pass a point, CLOUD.dir the way the
// wind carries it, CLOUD.room how much of that shade reaches the desk beyond. What the polish reflects of the room
// swings a few degrees with the light (CLOUD.drift degrees over CLOUD.driftPeriod seconds). At t = 0 the resting seal
// sits in full sun and the swing is at its middle, the scene every earlier round showed; a capture that compares two
// passes stands the clock there (window.__fathom.hold = 0).
const CLOUD = { depth: 0.5, span: 6, period: 12, dir: [0.93, 0.37], room: 0.9, drift: 14, driftPeriod: 19 };
const REST = [4.4, 0.3]; // seal 1 on the mat (media/seal/stage.json)
const K = CLOUD.dir.map((d) => d * 2 * Math.PI / CLOUD.span);
const cloudAt = (x, z, t) => CLOUD.depth * (0.5 - 0.5 * Math.cos(K[0] * (x - REST[0]) + K[1] * (z - REST[1]) - 2 * Math.PI * t / CLOUD.period));
const C = {}; // the cloud's uniforms, shared by the mat and the desk beyond
const CLOUD_GLSL = `uniform vec4 cloudW;
uniform float cloudRoom;
float cloudAt(vec2 p) { return cloudW.w * (0.5 - 0.5 * cos(dot(p, cloudW.xy) - cloudW.z)); }
`;
let envBase = null;
let mat, room, three3 = null, steel3 = [], dim4 = [], heat, glow, ground, U = null, M = null;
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

// How strongly the turned steel stretches its highlight round the axis (three.js anisotropy, 0 to 1). The face and the
// body were faced and turned on a lathe, so their tool marks run round the axis; the knurl and the engraving's floor
// were cut across it, so they keep a round highlight.
const TURN = { 'face steel': 0.55, 'turned steel': 0.7, 'cut steel': 0.55 };
// Inside this radius of the axis (from the first to the second number, in seal units) the grain fades to none.
const TURN_CORE = [0.06, 0.3];

// The floor of each cut is a matte cut lit by its own light, not by the polish's reflection: the key light by its angle
// to the face (and the window's shadow), the room and the hemisphere light as a diffuse surface sees them, and a small
// fill of its own (FLOOR.fill, out with mood.lit), all darkened by the baked occlusion of the cut. So a letter reads pale
// wherever the polish around it is darker, at every angle. Where the polish comes within FLOOR.gap of that tone or
// outshines it, a thin stroke goes dark under it instead, at a third of the polish (FLOOR.under), so no small letter
// sinks into the turned highlight. The polish there is the floor shaded as the face itself (FILL: the face's colour,
// roughness and turn). The numeral at the centre never takes the dark (inside FLOOR.numeral of the axis, the small
// letters all lie beyond 0.3): its broad pale floor holds against the polish everywhere, and a switch on it split it
// into a pale half and a dark half, or notched its edges where the highlight crossed. Each earlier floor vanished
// somewhere: a fixed grey in the turned highlight (review 4), a black floor in the dark lobe (review 5), a frost keyed to
// the face (review 6), and the own-lit floor alone in the highlight's shoulder on the first screen (round 16's first
// try, the E of REFUSED). The walls stay bare steel (WALL). The geometry and its baked occlusion are unchanged.
const FLOOR = { color: 0.4, fill: 0.1, gap: 1.6, under: 3, numeral: 0.26 };
const FILL = { 'cut steel': { color: 0.56, roughness: 0.27 } };
const WALL = { color: 0.5, roughness: 0.36 };

// The glTF loader makes standard materials; anisotropy needs the physical one. Same maps, same numbers.
const KEEP = ['name', 'color', 'roughness', 'metalness', 'map', 'roughnessMap', 'metalnessMap', 'aoMap', 'aoMapIntensity',
  'normalMap', 'normalScale', 'emissive', 'emissiveMap', 'emissiveIntensity', 'envMapIntensity', 'side', 'flatShading', 'userData'];
function physical(THREE, m) {
  const p = new THREE.MeshPhysicalMaterial();
  for (const k of KEEP) if (m[k] !== undefined) p[k] = m[k]?.isColor || m[k]?.isVector2 ? m[k].clone() : m[k];
  p.anisotropy = TURN[m.name];
  const f = FILL[m.name];
  if (f) { p.color.setScalar(f.color); p.roughness = f.roughness; }
  return p;
}

// One shader patch for every seal material: the plate's shadow on its light, the mat's colour in what the steel
// reflects downward while the desk light is on, and, on turned steel, the highlight's grain laid round the seal's axis.
// The axis is the mesh's own +Y (Blender's Z), and every seal mesh sits on it untransformed, so the direction is worked
// out per pixel from the view-space axis and centre rather than read from a map: no seam, no texture, exact at any size.
function patch(THREE, m) {
  const fill = !!FILL[m.name];
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vShadeWorld;\nvarying vec3 vTurnAxis;\nvarying vec3 vTurnCentre;\nvoid main() {')
      .replace('#include <project_vertex>', `#include <project_vertex>
vShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTurnAxis = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
vTurnCentre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
uniform float matBounce;
uniform vec3 matTint;
uniform float floorFill;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
void main() {`)
      // The grain runs round the axis: the tangent is the axis crossed with the way out from it, laid into the surface.
      // On the axis itself there is no way round, and three's own frame is kept.
      .replace('#include <lights_physical_fragment>', `${fill ? `{
    float wall = smoothstep(0.4, 0.8, 1.0 - abs(dot(normal, vTurnAxis)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${WALL.color.toFixed(3)}), wall);
    roughnessFactor = mix(roughnessFactor, ${WALL.roughness.toFixed(3)}, wall);
  }` : ''}
#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
  {
    vec3 outward = -vViewPosition - vTurnCentre;
    outward -= vTurnAxis * dot(outward, vTurnAxis);
    vec3 around = cross(vTurnAxis, outward);
    around -= normal * dot(around, normal);
    float n = length(around);
    if (n > 1e-5) {
      material.anisotropyT = around / n;
      material.anisotropyB = cross(normal, material.anisotropyT);
    }
    // Near the centre the lathe's circles grow smaller than the highlight itself, so the grain stops stretching it: the
    // turn fades out inside TURN_CORE of the axis, and its pole no longer pinches a bowtie into the numeral (review 7).
    material.anisotropy *= smoothstep(${TURN_CORE[0].toFixed(3)}, ${TURN_CORE[1].toFixed(3)}, length(outward));
    material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
  }
#endif`)
      // In the window's shadow only the room's own light reaches the steel: the sun is gone, and what the polish
      // reflects is the dim side of the room. While the desk light is on, what the steel reflects below the horizon is
      // the green mat; the tint goes with the light and with the lift, so nothing green is left in the dark room.
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.85 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
    vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    reflectedLight.indirectSpecular *= mix(vec3(1.0), matTint, matBounce * smoothstep(0.1, -0.5, rw.y));
  }`)
      .replace('#include <opaque_fragment>', `${fill ? `{
    float floorW = 1.0 - smoothstep(0.4, 0.8, 1.0 - abs(dot(normal, vTurnAxis)));
    float occ = 1.0;
#ifdef USE_AOMAP
    occ = ambientOcclusion;
#endif
    vec3 keyE = vec3(0.0);
#if NUM_DIR_LIGHTS > 0
    keyE = directionalLights[0].color * max(dot(geometryNormal, directionalLights[0].direction), 0.0) * (1.0 - 0.94 * plateShade());
#endif
    vec3 cut = vec3(${FLOOR.color.toFixed(3)}) * (RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5)) + floorFill * occ);
    float over = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) * ${FLOOR.gap.toFixed(3)} / max(dot(cut, vec3(0.2126, 0.7152, 0.0722)), 1e-5);
    vec3 rad = -vViewPosition - vTurnCentre;
    rad -= vTurnAxis * dot(rad, vTurnAxis);
    cut = mix(cut, outgoingLight / ${FLOOR.under.toFixed(3)}, smoothstep(0.95, 1.05, over) * smoothstep(${FLOOR.numeral.toFixed(3)}, ${(FLOOR.numeral + 0.03).toFixed(3)}, length(rad)));
    outgoingLight = mix(outgoingLight, cut, floorW);
  }` : ''}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (fill ? 'seal-steel-shade-floor-3' : 'seal-steel-shade');
  m.needsUpdate = true;
}

export function loaded({ THREE, scene, renderer, manifest }, slot, o) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  if (!U) {
    U = {
      shadeK: { value: 1 }, shadeLine: { value: new THREE.Vector4(SHADE.nx, SHADE.nz, SHADE.c, SHADE.pen) },
      shadeSun: { value: new THREE.Vector3(0, 1, 0) }, shadeY: { value: 0 },
      matBounce: { value: 1 }, floorFill: { value: FLOOR.fill }, matTint: { value: new THREE.Vector3(...BOUNCE) },
    };
    const k = manifest.key, d = new THREE.Vector3(...k.pos).sub(new THREE.Vector3(...k.target)).normalize();
    U.shadeSun.value.copy(d);
  }
  // Every material becomes physical once, shared as the file shares it, before entry 3 and entry 4 take their copies.
  const swap = new Map();
  o.traverse((m) => {
    if (!m.isMesh) return;
    if (!swap.has(m.material)) swap.set(m.material, physical(THREE, m.material));
    m.material = swap.get(m.material);
  });
  for (const g of [...o.children]) {
    if (!/^seal-\d$/.test(g.name)) continue;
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
      // Entry 3 gets its own materials, so tempering it leaves the others steel. The blackened letters stay black.
      g.traverse((m) => {
        if (!m.isMesh) return;
        m.material = m.material.clone();
        if (!FILL[m.material.name]) steel3.push([m.material, m.material.color.clone()]);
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
      for (const t of ['roughnessMap', 'aoMap']) if (m.material[t]) m.material[t].anisotropy = maxAniso;
      patch(THREE, m.material);
      patched.add(m.material);
    });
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
  Object.assign(C, { cloudW: { value: new THREE.Vector4(K[0], K[1], 0, CLOUD.depth) }, cloudRoom: { value: CLOUD.room } });
  const roomMat = new THREE.MeshBasicMaterial({ map: b, toneMapped: false });
  roomMat.onBeforeCompile = (sh) => {
    sh.uniforms.blueNoise = { value: noise };
    Object.assign(sh.uniforms, C);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 vRoomXZ;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRoomXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'uniform sampler2D blueNoise;\nvarying vec2 vRoomXZ;\n' + CLOUD_GLSL + sh.fragmentShader
      .replace('#include <opaque_fragment>', 'outgoingLight *= 1.0 - cloudRoom * cloudAt(vRoomXZ);\n#include <opaque_fragment>')
      .replace('#include <dithering_fragment>',
      'gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);');
  };
  room = new THREE.Mesh(geo, roomMat);
  room.position.set(4.4, -0.004, -1.2);
  room.scale.set(1.7, 1, 1.7);
  // The plate: the photograph, at the scale of the mat's own centimetre grid, fading into the room at the mat's own
  // edge. The photograph runs on past the mat onto the desk's wood; as the mat falls away the frame widens past the
  // mat's corner, and that wood read as a torn corner of the picture (review 3), so only the mat is shown. MAT is where
  // the green starts and stops in img/plate-3600.webp (left, right, top, bottom, as shares of its width and height),
  // and the fade runs 0.15 units inward from there.
  const MAT = [0.084, 0.917, 0.109, 0.922], E = 128, edge = new Uint8Array(E * E * 4);
  for (let y = 0; y < E; y++) for (let x = 0; x < E; x++) {
    const u = x / (E - 1), t = 1 - y / (E - 1);          // t from the photograph's top: the texture's rows run bottom up
    const d = Math.min((u - MAT[0]) * ph.size[0], (MAT[1] - u) * ph.size[0], (t - MAT[2]) * ph.size[1], (MAT[3] - t) * ph.size[1]);
    const v = Math.min(1, Math.max(0, d / 0.15));
    edge.fill(Math.round(v * v * (3 - 2 * v) * 255), (y * E + x) * 4, (y * E + x) * 4 + 4);
  }
  const edgeMap = new THREE.DataTexture(edge, E, E);
  edgeMap.magFilter = edgeMap.minFilter = THREE.LinearFilter;
  edgeMap.needsUpdate = true;
  // The mat is a lit plane under the same key light and shadow map as the seal. The photograph already holds the
  // sun and the window's shadow, so the plane shows it as photographed wherever the key light reaches it, and the
  // light the scene computes only scales it: under the seal's own shadow the sunlit mat falls to the photograph's shade
  // share (SHARE), in the window's shadow nothing changes (the sun is already gone there), and close round the rim the
  // seal shuts out some of the sky too (contact occlusion, only while it rests on the mat). The shadow is read from the
  // key light's shadow map with a search for the seal above each point and sixteen taps on a disc whose radius is that
  // gap times the window's angular size (LIGHT): hard where the seal touches the mat, softer as the gap grows, and round
  // at every width, where the engine's square PCF pattern spread a lifted seal's shadow into a square.
  // As the seal lifts the mat falls away, goes out of focus (nine taps on a disc from a softer mip, widening with mood
  // 'blur' the way a lens focused on the rising seal loses the surface behind it) and the desk light goes out (mood
  // 'mat'), which is how the reference leaves its mat: it goes dark, it does not fade.
  M = {
    matBlur: { value: 0 }, matLight: { value: 1 }, matSearch: { value: 0.05 },
    matShadowGeo: { value: new THREE.Vector3(2 * (manifest.key.shadow?.box ?? 4), (manifest.key.shadow?.far ?? 40) - 0.1, manifest.key.shadow?.size ?? 2048) },
    matAO: { value: new THREE.Vector4(0, 0, 0, 0) }, matShare: { value: new THREE.Vector3(...SHARE) },
    matShade: { value: new THREE.Vector4(SHADE.nx, SHADE.nz, SHADE.c, SHADE.pen) },
  };
  const matMat = new THREE.MeshLambertMaterial({ map: a, alphaMap: edgeMap, toneMapped: false, transparent: true, depthWrite: false });
  matMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, M, C);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vMatWorld;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform float matBlur;
uniform float matLight;
uniform float matSearch;
${CLOUD_GLSL}
uniform vec3 matShadowGeo;
uniform vec4 matAO;
uniform vec3 matShare;
uniform vec4 matShade;
varying vec3 vMatWorld;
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
const vec2 matDisc[16] = vec2[](vec2(-0.94201624, -0.39906216), vec2(0.94558609, -0.76890725), vec2(-0.094184101, -0.92938870),
  vec2(0.34495938, 0.29387760), vec2(-0.91588581, 0.45771432), vec2(-0.81544232, -0.87912464), vec2(-0.38277543, 0.27676845),
  vec2(0.97484398, 0.75648379), vec2(0.44323325, -0.97511554), vec2(0.53742981, -0.47373420), vec2(-0.26496911, -0.41893023),
  vec2(0.79197514, 0.19090188), vec2(-0.24188840, 0.99706507), vec2(-0.81409955, 0.91437590), vec2(0.19984126, 0.78641367),
  vec2(0.14383161, -0.14100790));
// 1 where the key light reaches the mat, 0 under the seal; matShadowGeo is the shadow camera's width, depth and size.
float matSun() {
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  vec4 sc = vDirectionalShadowCoord[0];
  sc.xyz /= sc.w;
  sc.z += directionalLightShadows[0].shadowBias;
  if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
  float a = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  mat2 rot = mat2(cos(a), sin(a), -sin(a), cos(a));
  float search = matSearch / matShadowGeo.x, sum = 0.0, n = 0.0;
  for (int i = 0; i < 16; i++) {
    float d = unpackRGBAToDepth(texture2D(directionalShadowMap[0], sc.xy + rot * matDisc[i] * search));
    if (d < sc.z) { sum += d; n += 1.0; }
  }
  if (n < 0.5) return 1.0;
  float gap = (sc.z - sum / n) * matShadowGeo.y;
  float r = max(1.5 / matShadowGeo.z, gap * ${LIGHT.toFixed(3)} / matShadowGeo.x), lit = 0.0;
  for (int i = 0; i < 16; i++) lit += step(sc.z, unpackRGBAToDepth(texture2D(directionalShadowMap[0], sc.xy + rot * matDisc[i] * r)));
  return lit / 16.0;
#else
  return 1.0;
#endif
}
void main() {
  vec4 matTex = vec4(1.0);`)
      // The photograph is held apart; the lights below see a white surface.
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n  matTex = matSample(vMapUv);\n#endif')
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `
  float sun = matSun() * (1.0 - cloudAt(vMatWorld.xz));
  // In the photograph's window shadow there is no sun to take away.
  float open = 1.0 - smoothstep(-matShade.w, matShade.w, dot(matShade.xy, vMatWorld.xz) + matShade.z);
  // Contact occlusion round the seal's rim while it rests on the mat.
  float rimD = max(0.0, length(vMatWorld.xz - matAO.xy) - ${R.toFixed(1)});
  float ao = 1.0 - matAO.z * (0.55 * exp(-rimD / 0.04) + 0.25 * exp(-rimD / 0.18));
  vec3 lit = mix(vec3(ao), (1.0 - matShare) * sun * mix(1.0, ao, 0.5) + matShare * ao, open);
  vec3 outgoingLight = matTex.rgb * lit * matLight;`);
  };
  mat = new THREE.Mesh(geo, matMat);
  mat.position.set(ph.center[0], -0.002, ph.center[1]);
  // The mat reads the shadow map itself (matSun), so the engine's own lookup is switched off for it.
  mat.receiveShadow = false;
  mat.renderOrder = 1;
  scene.add(room, mat);
  // Entry 3 tempered: steel taken past straw to an amber bronze, still a metal, so it keeps its turning and its
  // reflections. Both colours come from the page's own tokens: the metal is the accent (the "Entry 3 broken" label
  // under it) warmed toward the fail red, which gives the highlights their copper; the glow is a breath of the accent,
  // low enough that the struck letters read by the key light, not by the glow.
  const token = (name, fallback) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback);
  glow = token('--accent', '#f9ad26');
  heat = glow.clone().lerp(token('--fail', '#ff9c8a'), 0.3).multiplyScalar(0.82);
  ground = scene.background?.clone();
  envBase = scene.environmentRotation.clone();
}

const up = [0, 0, 0];
export function frame({ THREE, scene, camera, renderer, mood, key, t: now = 0 }) {
  if (!mat) return;
  // The band's phase, offset so that at t = 0 its clear middle sits on the resting seal; the key takes the cloud where
  // seal 1 is now.
  C.cloudW.value.z = 2 * Math.PI * now / CLOUD.period + K[0] * REST[0] + K[1] * REST[1];
  const s1p = pivots[0]?.position;
  key.intensity *= 1 - cloudAt(s1p?.x ?? REST[0], s1p?.z ?? REST[1], now);
  scene.environmentRotation.y = envBase.y + CLOUD.drift * Math.PI / 180 * Math.sin(2 * Math.PI * now / CLOUD.driftPeriod);
  const L = mood.mat ?? 0, drop = mood.drop ?? 0, y = -0.002 - DROP * drop;
  mat.visible = L > 0.001;
  mat.position.y = y;
  room.position.y = -0.004 - DROP * drop;
  M.matBlur.value = mood.blur ?? 0;
  M.matLight.value = L;
  // What the steel reflects of the mat goes with the desk light and with the lift: none of it is left in the dark room.
  U.matBounce.value = L * (1 - drop);
  // The shadow map is drawn only while there is a mat to fall on; nothing else in the scene receives one.
  renderer.shadowMap.autoUpdate = mat.visible;
  room.material.color.setScalar(mood.room);
  // The room photo fades to the ground colour at its edges, so the background dims with it and no plane edge shows.
  if (ground) scene.background.copy(ground).multiplyScalar(mood.room);
  U.shadeK.value = mood.gobo ?? 0;
  U.floorFill.value = FLOOR.fill * (mood.lit ?? 1);
  U.shadeY.value = y;
  const s1 = pivots[0];
  if (s1) {
    const h = Math.max(0, s1.position.y - T / 2 - y - 0.002);
    M.matAO.value.set(s1.position.x, s1.position.z, Math.exp(-h / 0.08), 0);
    // The blocker search reaches as far as the widest penumbra the seal can cast from where it is.
    M.matSearch.value = (h + T + 2 * R) * LIGHT + 0.02;
  }
  // Entry 3 rewritten: its face now reads the new answer, and the steel tempers where the chain breaks.
  const t = mood.tamper ?? 0;
  if (three3) {
    three3.face.visible = t < 0.5;
    three3.rewritten.visible = t >= 0.5;
    // The glow dies with the light (mood.lit), so the seal does not shine on after the chain has gone dark.
    const lit = mood.lit ?? 1;
    for (const [m, c] of steel3) {
      m.color.copy(c).lerp(heat, t);
      m.emissive.copy(glow).multiplyScalar(0.015 * t * lit);
    }
  }
  for (const [m, c] of dim4) m.color.copy(c).multiplyScalar(1 - 0.45 * t);
  // Labels sit under each seal, placed from the camera so they follow the seal on screen; each label's top edge is
  // its anchor, so a third line under entry 4 grows downward and the row's labels stay level.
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
