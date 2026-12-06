// scene.js: what the seal stage adds to the fathom engine. The engine moves the camera, the seals and the lights
// from media/seal/stage.json; this file lays the photographed mat under them as a lit plane that takes the seal's real
// shadow from the key light's shadow map, keeps each seal's label with it, turns the steel's highlight round the axis the
// way a lathe leaves it, lets the photograph's own window shadow fall across the seal, puts the desk light out as the
// seal lifts, and tempers entry 3 when the timeline says so. The engraving is geometry cut into the face in Blender
// (scripts/seal/seal.py); here it takes a laser's dark oxide, and the steel round it the light its tool marks scatter.
// Everything here reads p through the manifest's mood, so it reverses.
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
// The window's light on its own clock. Cloud passes the sun outside the window, and because the window is small beside
// a cloud it covers the whole window at once: the sunlit mat falls toward the photograph's own shadow, which had no sun
// to lose, the desk beyond dims with it and the key light on the steel dims by the same amount, so mat and seal keep
// one light (review 8, finding 4: bands crossing the mat at their own angle contradicted the window's shadow).
// The cloud is broken: two layers pass at their own speeds (CLOUD.layers, each a share of the cloud and the seconds
// from one clear sky to the next), so the light never settles into one even beat and is moving at almost any moment a
// reader stops. CLOUD.depth is how much of the sun the thickest cloud takes, CLOUD.room how much of it reaches the
// desk beyond. What the polish reflects of the room swings a few degrees with the light (CLOUD.drift degrees over
// CLOUD.driftPeriod seconds). At t = 0 the sun is clear and the swing at its middle, the scene every earlier round
// showed; a capture that compares two passes stands the clock there (window.__fathom.hold = 0).
const CLOUD = { depth: 0.5, layers: [[0.6, 12], [0.4, 7.3]], room: 0.9, drift: 14, driftPeriod: 19 };
const cloudAt = (t) => CLOUD.depth * CLOUD.layers.reduce((c, [share, period]) => c + share * (0.5 - 0.5 * Math.cos(2 * Math.PI * t / period)), 0);
const C = {}; // the cloud's uniforms, shared by the mat and the desk beyond
const CLOUD_GLSL = `uniform float cloud;
uniform float cloudRoom;
`;
let envBase = null;
let mat, room, three3 = null, steel3 = [], temper3 = [], dim4 = [], heat, glow, ground, U = null, M = null, labelAt = null;
// Entry 3's temper, per material: only its steel takes one, so every other seal's reads 0.
const NO_TEMPER = { value: 0 };
// How far, in progress, a seal's label takes to arrive once its seal stands in place (manifest labelsAt).
const LABEL_FADE = 0.015;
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
// body were faced and turned on a lathe, so their tool marks run round the axis; the knurl was cut across it, and the
// engraving was burned into the face by a laser, so neither carries the lathe's grain and both keep a round highlight.
const TURN = { 'face steel': 0.45, 'turned steel': 0.7 }; // the face from round 27 a step milder, so its lobes sit nearer the hub's sheen
// From round 38 the cut takes the face's grain as far as it has faded into the face (FINE_LOD below), and none elsewhere.
TURN['cut steel'] = TURN['face steel'];
// From round 25 the lathe's grain runs only on the two rings of hash outside the inner groove (radius 0.608) and stops at
// the groove, so the turned highlight's cones end at a cut line instead of fading through ENTRY in a dark band (review 14,
// finding 3), and the grain's pole, where a turned highlight pinches to a point, never falls inside the numeral (review 9,
// finding 2).
// From round 27 the hub keeps a fine share of the same lathe grain (HUB_GRAIN of the rings' stretch, faded in clear of the
// numeral between two radii) and sits between the rings' polish and the bevels' satin (HUB_ROUGH): round 25's
// lapped mirror glared beside the rings and round 26's satin read as putty in a steel ring (reviews 15 and 16, finding 3).
// Round 28 gave it more of the grain and a little less roughness; review 18 still read a step at the inner groove, the hub
// a darker insert in the turn (finding 2), so from round 29 the hub carries the rings' whole grain and polish and the
// steel is one surface from the rim to the numeral's clear ring. Review 19 read round 29's short fade (0.22 to 0.34) as a
// glare ridge cut off under ENTRY and a four-lobed pinwheel at the axis (finding 2), so from round 30 the grain tapers
// over the whole hub, from nothing near the axis to the rings' full grain at the inner groove, and the turned highlight
// thins out toward the numeral with no edge anywhere on the face.
// Review 20 read that taper as two blisters of glare at 12:00 and 6:00 round a duller centre (finding 2): a turned grain
// on a flat disc always gathers its highlight into cones at the axis. From round 31 the hub inside the inner groove
// (HUB_EDGE) is brushed straight along the face's own tangent at HUB_GRAIN of the rings' strength, the way a dial's centre
// is finished inside a turned ring, so its highlight is one even band that crosses it as the seal turns.
// Review 22 read a white ring just inside the groove round a flat brown centre (finding 2): round 31 kept round 25's ramp,
// which lifted the hub's grain from HUB_GRAIN to full strength between radius 0.56 and the groove. From round 33 the
// grain steps at the groove, where the cut hides the change, and the hub carries HUB_GRAIN out to its edge.
// Review 23 read round 33's straight brush flip as the seal turned, a bright disc inside darker rings at low tilt and a
// dull plug once it turned (finding 2). build/review/hub.mjs measured it: the hub sat up to 29 L* off its rings at 6 of
// 15 poses. Every finish that differs from the rings flips somewhere, since the rings' turned grain shows every
// direction at once and a single brush shows one; round 34 measured nine (isotropic polished and satin, the straight
// brush both ways and on the diagonal, a lighter turn) and each set the hub 12 to 33 L* off its rings at some pose. So
// from round 34 the face is one turned surface from the rim to the axis, as a lathe leaves a faced disc, and its
// highlight runs as one bar across rings and hub with the axis under the numeral; the hub stays within 4 L* of its rings.
// HUB_EDGE is now only where the hub ends, for the hub mask (window.__fathom.cutMask = 'hub') and check-fit's copper.
// scripts/check-maps.mjs fails a ramp inside HUB_EDGE.
const HUB_EDGE = 0.606;
// Review 24 and 25 (finding 2) read the turned highlight's two wedges pinching to a point at the axis behind the numeral
// 1. On a lathe the tool's nose and the groove's own curvature scatter the grain's direction more and more toward the
// centre, so the stretch gives way to a round lobe of the same width there. From round 36, within AXIS_CORE of the axis
// the stretch fades and the roughness rises to the stretched lobe's width (the shader below). Measured on the close-up,
// the desk and the phone's turn against 0.06 and 0.16 (build/instruments/r36/axis): at 0.06 the wedges still meet in a
// point beside the numeral's stem, at 0.16 the centre dulls, and at 0.1 they meet in a rounded tip behind the stem.
const AXIS_CORE = 0.1;

// The fine engraving (both hash rings with SHA-256 and PREV, from radius FINE_R out, and the rule's name below the
// verdict, past FINE_Z on the face) is set 0.05 to 0.074 of the radius tall. Too small to read, it breaks into dark
// ticks, as on the chain (review 26, finding 3), so there the whole cut fades into the face: colour, metal, roughness
// and grain to the face steel's own, the occlusion out of the recess, and the walls' normals bent to the face's, so
// nothing of the letters is left and the two grooves (FINE_GROOVE, kept out of the fade) read as plain lathe rings, with
// the captions carrying the words. Two things fade it, whichever is more (FINE_MAX of it at most):
//   - the stage, through mood.fine in media/seal/stage.json: nothing on the first screen and through the turn, all of
//     it once the camera has drawn back for the chain. Round 37 faded by pixel size alone, and the desk's chain stands
//     within a fifth of the first screen's size (build/instruments/r38/span.txt), so no size could fade one and keep the
//     other (review 27, finding 3);
//   - the pixel, where one CSS pixel spans more than FINE_LOD[0] of the face along the footprint's long axis, wholly by
//     FINE_LOD[1]. In CSS pixels, so a 3x phone fades what a person cannot read, not what the GPU cannot draw. Every first
//     screen and turn measured stays under 0.01 (the phone's turn at its 95th percentile, span.txt), so only a seal
//     smaller than any of them fades by size alone.
// Round 38 also tried a fade by slant for the turn's far rim at 1x (review 27, finding 3), where the footprint runs half
// as long again one way as the other. It faded the desk's left rim to solid grey letters, and on a phone at 1x its edge
// left letters within 0.4 L* of their steel (build/instruments/r38/letters-slant.log), so the rim keeps its cut.
// letters.mjs reads a stroke faded past half as steel. Seal units are the glTF's: the face lies in x and z, Blender's -y
// is z.
const FINE_R = 0.62, FINE_Z = 0.415, FINE_HUB = 0.598, FINE_GROOVE = [0.76, 0.81], FINE_LOD = [0.0135, 0.02], FINE_MAX = 1;

// The cut is a laser's dark oxide: a near-black, rough film with no metal left at its surface, so it reflects as a dull
// dielectric (FILL: colour, roughness, and a sheen that never passes that share even at a grazing angle, where bare metal
// would mirror the room). The turned steel round it scatters part of the light that falls on it through its tool marks,
// SCATTER of its colour, as a matte surface would take the key by its angle and the window's shadow, the room and the
// hemisphere. So the face's darkest lobe never falls to black, and the oxide always sits well below it: every letter
// reads dark on the face at every angle, with no switch between a pale and a dark stroke and nothing borrowed from the
// face's grain. Each earlier cut vanished somewhere because it was one tone, or two, set against a face that ran from
// black to white: a fixed grey in the turned highlight (review 4), a black floor in the dark lobe (review 5), a frost
// keyed to the face (review 6), and a pale floor that switched to dark where the face outshone it, which faded at the
// switch (review 9: REF of REFUSED, the c of secrets). build/review/letters.mjs holds every letter 12 L* or more from
// its steel at the poses a visitor stops on; round 19's cut failed it at 17 of 19, with gaps down to 0.
const SCATTER = 0.22;
const FILL = { 'cut steel': { color: 0.02, roughness: 0.6, specular: 0.06 } };

// The glTF loader makes standard materials; anisotropy needs the physical one. Same maps, same numbers.
const KEEP = ['name', 'color', 'roughness', 'metalness', 'map', 'roughnessMap', 'metalnessMap', 'aoMap', 'aoMapIntensity',
  'normalMap', 'normalScale', 'emissive', 'emissiveMap', 'emissiveIntensity', 'envMapIntensity', 'side', 'flatShading', 'userData'];
function physical(THREE, m) {
  const p = new THREE.MeshPhysicalMaterial();
  for (const k of KEEP) if (m[k] !== undefined) p[k] = m[k]?.isColor || m[k]?.isVector2 ? m[k].clone() : m[k];
  p.anisotropy = TURN[m.name] ?? 0;
  const f = FILL[m.name];
  if (f) { p.color.setScalar(f.color); p.roughness = f.roughness; p.metalness = 0; p.specularIntensity = f.specular; }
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
    sh.uniforms.temper = m.userData.temper ?? NO_TEMPER;
    sh.uniforms.fadeTone = m.userData.fadeTone ?? { value: new THREE.Color(0.56, 0.565, 0.575) };
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vShadeWorld;\nvarying vec3 vTurnAxis;\nvarying vec3 vTurnCentre;\nvarying vec3 vSealLocal;\nvarying vec3 vCamLocal;\nvoid main() {')
      .replace('#include <project_vertex>', `#include <project_vertex>
vSealLocal = transformed;
vCamLocal = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
vShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTurnAxis = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
vTurnCentre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
uniform float matBounce;
uniform vec3 matTint;
uniform float cutMask;
uniform float sealDpr;
uniform float fineMood;
uniform vec3 fadeTone;
float fineLod = 0.0;
float fineRegion = 0.0;
vec2 sealSpan = vec2(0.0);
uniform float temper;
uniform vec3 temperCore;
uniform vec3 temperEdge;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
varying vec3 vSealLocal;
varying vec3 vCamLocal;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
void main() {`)
      // The grain runs round the axis: the tangent is the axis crossed with the way out from it, laid into the surface.
      // On the axis itself there is no way round, and three's own frame is kept.
      .replace('#include <lights_physical_fragment>', `{
    // Entry 3 tempered from where the rewrite struck: amber bronze at the centre, straw further out, and the rim still
    // steel, the way heat spreads through a disc and colours its oxide by how hot each ring ran (review 11, finding 2).
    vec3 fromAxis = -vViewPosition - vTurnCentre;
    fromAxis -= vTurnAxis * dot(fromAxis, vTurnAxis);
    float ring = clamp(length(fromAxis), 0.0, 1.0);
    // From round 25 the heat spreads through the hold: the face turns at temper 0.5, and from there the coloured front
    // runs out from the struck centre to the rim by temper 1 (p 1), so the chain keeps changing while it stands.
    // From round 29 the heat comes up with the break, between temper 0.42 and 0.56 (p 0.69 to about 0.71), and over most
    // of the face at once, where round 28's spot at the centre left the face cold grey under a caption reading BROKEN
    // (review 18, finding 4); the front still runs on to the rim through the hold.
    // From round 34 the heat comes up over the same last pixels of scroll as the tamper's words, tamper 0.4929 to 0.5, and
    // its front starts at 0.95, so the whole hub is copper as the face turns (review 23, finding 6: the copper rose over
    // p 0.70 to 0.711, after the caption read BROKEN). scripts/check-fit.mjs reads these numbers.
    float front = mix(0.95, 1.06, clamp(temper * 2.0 - 1.0, 0.0, 1.0));
    vec3 oxide = mix(temperCore, temperEdge, smoothstep(0.2 * front, 0.8 * front, ring));
    diffuseColor.rgb = mix(diffuseColor.rgb, oxide, smoothstep(0.4929, 0.5, temper) * (1.0 - 0.85 * smoothstep(front - 0.32, front, ring))${fill ? ' * fineLod' : ''});
  }
#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
  {
${fill ? `    material.anisotropy *= fineLod;
    material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
` : ''}    vec3 outward = -vViewPosition - vTurnCentre;
    outward -= vTurnAxis * dot(outward, vTurnAxis);
    vec3 around = cross(vTurnAxis, outward);
    around -= normal * dot(around, normal);
    float n = length(around);
    if (n > 1e-5) {
      material.anisotropyT = around / n;
      material.anisotropyB = cross(normal, material.anisotropyT);
    }
    // The pole of the grain: within r0 = AXIS_CORE of the axis the stretch fades as r^2 / (r^2 + r0^2) and the round
    // lobe widens by the same share to the stretched one's width, so the light the stretch carried stays and the two
    // wedges of the turned highlight meet in a rounded tip.
    float r2 = dot(outward, outward);
    float keep = r2 / (r2 + ${(AXIS_CORE ** 2).toFixed(4)});
    material.roughness = mix(sqrt(material.alphaT), material.roughness, keep);
    material.anisotropy *= keep;
    material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
  }
#endif`)
      // The fine engraving fades into the face by the stage and by the pixel (FINE_LOD above). The span is worked out for
      // every material, outside any branch, so its derivatives hold; sealSpan is the square root of the area one CSS
      // pixel covers on the face and the long axis of that footprint, in seal units. It is read on the face's own plane,
      // where the pixel's ray meets it, so a letter's walls and floor fade as one: read on the walls themselves, a wall
      // seen edge-on spans less than the floor beside it and stayed dark round a faded floor, a hollow letter.
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
  {
    vec3 ray = vSealLocal - vCamLocal;
    float plane = vSealLocal.y > 0.15 ? ${T.toFixed(3)} : 0.0;
    vec3 onFace = vCamLocal + ray * ((plane - vCamLocal.y) / (abs(ray.y) > 1e-6 ? ray.y : 1e-6));
    vec3 sdx = dFdx(onFace), sdy = dFdy(onFace);
    float sxx = dot(sdx, sdx), syy = dot(sdy, sdy), sxy = dot(sdx, sdy);
    float det = max(sxx * syy - sxy * sxy, 0.0), tr = sxx + syy;
    sealSpan = vec2(sqrt(sqrt(det)), sqrt(0.5 * (tr + sqrt(max(tr * tr - 4.0 * det, 0.0))))) * sealDpr;
    float rr = length(vSealLocal.xz);
    fineRegion = max(step(${FINE_R.toFixed(3)}, rr) * (1.0 - step(${FINE_GROOVE[0].toFixed(3)}, rr) * step(rr, ${FINE_GROOVE[1].toFixed(3)})),
      step(${FINE_Z.toFixed(3)}, vSealLocal.z) * step(rr, ${FINE_HUB.toFixed(3)}));
    fineLod = fineRegion * ${FINE_MAX.toFixed(2)} * max(fineMood, smoothstep(${FINE_LOD[0].toFixed(4)}, ${FINE_LOD[1].toFixed(4)}, sealSpan.y));
  }
${fill ? `  {
    // The face steel reads its roughness from G and its metal from B of the file's one texture, which the cut also
    // carries, as its occlusion in R.
    vec3 faceMap = texture2D(aoMap, vAoMapUv).rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb, fadeTone, fineLod);
    metalnessFactor = mix(metalnessFactor, faceMap.b, fineLod);
    roughnessFactor = mix(roughnessFactor, faceMap.g, fineLod);
  }` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${fill ? '  normal = normalize(mix(normal, vTurnAxis, fineLod));' : ''}`)
      // In the window's shadow only the room's own light reaches the steel: the sun is gone, and what the polish
      // reflects is the dim side of the room. While the desk light is on, what the steel reflects below the horizon is
      // the green mat; the tint goes with the light and with the lift, so nothing green is left in the dark room.
      .replace('#include <aomap_fragment>', `${fill ? THREE.ShaderChunk.aomap_fragment.split('aoMapIntensity').join('(aoMapIntensity * (1.0 - fineLod))') : '#include <aomap_fragment>'}
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.85 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
    vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    reflectedLight.indirectSpecular *= mix(vec3(1.0), matTint, matBounce * smoothstep(0.1, -0.5, rw.y));
  }`)
      .replace('#include <opaque_fragment>', `{
    // The light a matte surface here would take: the key by its angle and the window's shadow, the room and the
    // hemisphere, under the baked occlusion. The turned steel scatters SCATTER of it, and the cut as much as it has
    // faded into the face.
    float occ = 1.0;
#ifdef USE_AOMAP
    occ = ambientOcclusion;
#endif
    vec3 keyE = vec3(0.0);
#if NUM_DIR_LIGHTS > 0
    keyE = directionalLights[0].color * max(dot(geometryNormal, directionalLights[0].direction), 0.0) * (1.0 - 0.94 * plateShade());
#endif
    outgoingLight += ${fill ? 'fineLod * ' : ''}${SCATTER.toFixed(3)} * diffuseColor.rgb * RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5));
  }
  // The letter check (build/review/letters.mjs) paints the cut red and the steel blue to find them on screen; blue, so
  // the green mat is never read as steel. The hub check (build/review/hub.mjs, cutMask 2) also paints the face's hub
  // magenta and its rings cyan, so the hub's lightness can be read against the rings round it.
  if (cutMask > 0.5) {
    vec3 r = -vViewPosition - vTurnCentre;
    r -= vTurnAxis * dot(r, vTurnAxis);
    outgoingLight = ${fill ? `fineLod > ${(FINE_MAX / 2).toFixed(3)} ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)` : m.name === 'face steel' ? `cutMask > 1.5 ? (length(r) < ${HUB_EDGE.toFixed(3)} ? vec3(1.0, 0.0, 1.0) : vec3(0.0, 1.0, 1.0)) : vec3(0.0, 0.0, 1.0)` : 'vec3(0.0, 0.0, 1.0)'};
  }
#include <opaque_fragment>`)
      // build/review/span.mjs (cutMask 3) reads the span off the screen: on the face's fine region R and G carry the
      // footprint's area and long-axis spans over 0.04 and B is full; everything else is black.
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
  if (cutMask > 2.5) gl_FragColor = ${fill || m.name === 'face steel' ? 'fineRegion > 0.5 ? vec4(min(sealSpan / 0.04, vec2(0.98)), 1.0, 1.0) : ' : ''}vec4(0.0, 0.0, 0.0, 1.0);`);
  };
  m.customProgramCacheKey = () => (fill ? 'seal-steel-oxide-7' : m.name === 'face steel' ? 'seal-face-scatter-2' : 'seal-steel-scatter-4'); // the face's hub mask makes its program its own
  m.needsUpdate = true;
}

export function loaded({ THREE, scene, renderer, manifest }, slot, o) {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  if (!U) {
    U = {
      shadeK: { value: 1 }, shadeLine: { value: new THREE.Vector4(SHADE.nx, SHADE.nz, SHADE.c, SHADE.pen) },
      shadeSun: { value: new THREE.Vector3(0, 1, 0) }, shadeY: { value: 0 },
      matBounce: { value: 1 }, cutMask: { value: 0 }, sealDpr: { value: 1 }, fineMood: { value: 0 }, matTint: { value: new THREE.Vector3(...BOUNCE) },
      temperCore: { value: new THREE.Vector3() }, temperEdge: { value: new THREE.Vector3() },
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
        m.material.userData.temper = { value: 0 };
        if (FILL[m.material.name]) temper3.push(m.material.userData.temper);
        else steel3.push([m.material, m.material.color.clone()]);
      });
      three3 = { face: g.getObjectByName('seal-3-face'), rewritten: g.getObjectByName('seal-3-face-rewritten') };
      three3.rewritten.visible = false;
    }
    if (g.name === 'seal-4') {
      // Entry 4 is never reached once entry 3 breaks; it goes cold beside the break.
      g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); dim4.push([m.material, m.material.color.clone()]); } });
    }
    // The faded cut takes its own face's colour, by reference, so entry 4's cold face takes its cut with it.
    let face = null;
    g.traverse((m) => { if (m.isMesh && m.material.name === 'face steel') face ??= m.material; });
    g.traverse((m) => { if (m.isMesh && FILL[m.material.name] && face) m.material.userData.fadeTone = { value: face.color }; });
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
  // At the end of the stage the room gives way to the page's own ground (mood.ground, from round 30), so the lit chain
  // stands on the colour the console's sheet carries and the sheet rises over it with no step at its edge.
  Object.assign(C, { cloud: { value: 0 }, cloudRoom: { value: CLOUD.room }, toGround: { value: 0 }, groundCol: { value: new THREE.Vector3() } });
  const roomMat = new THREE.MeshBasicMaterial({ map: b, toneMapped: false });
  roomMat.onBeforeCompile = (sh) => {
    sh.uniforms.blueNoise = { value: noise };
    Object.assign(sh.uniforms, C);
    sh.fragmentShader = 'uniform sampler2D blueNoise;\nuniform float toGround;\nuniform vec3 groundCol;\n' + CLOUD_GLSL + sh.fragmentShader
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight * (1.0 - cloudRoom * cloud), groundCol, toGround);\n#include <opaque_fragment>')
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
  float sun = matSun() * (1.0 - cloud);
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
  // Straw: the first colour steel takes as it heats, the accent paled toward the steel it grows from.
  const straw = glow.clone().lerp(new THREE.Color('#c9c4b8'), 0.55);
  U.temperCore.value.set(heat.r, heat.g, heat.b);
  U.temperEdge.value.set(straw.r, straw.g, straw.b);
  labelAt = manifest.labelsAt ?? null;
  ground = scene.background?.clone();
  if (ground) C.groundCol.value.set(ground.r, ground.g, ground.b);
  envBase = scene.environmentRotation.clone();
}

const up = [0, 0, 0];
export function frame({ THREE, scene, camera, renderer, p = 0, mood, narrow = false, key, t: now = 0 }) {
  if (!mat) return;
  // One cloud for the mat, the desk beyond and the key on the steel.
  C.cloud.value = cloudAt(now);
  key.intensity *= 1 - C.cloud.value;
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
  // The room photo fades to the ground colour at its edges, so the background dims with it and no plane edge shows; at the
  // end both give way to the ground itself.
  const g = mood.ground ?? 0;
  C.toGround.value = g;
  if (ground) scene.background.copy(ground).multiplyScalar(mood.room + (1 - mood.room) * g);
  U.shadeK.value = mood.gobo ?? 0;
  U.sealDpr.value = renderer.getPixelRatio();
  U.cutMask.value = window.__fathom?.cutMask === 'span' ? 3 : window.__fathom?.cutMask === 'hub' ? 2 : window.__fathom?.cutMask ? 1 : 0;
  U.fineMood.value = mood.fine ?? 0;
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
    for (const u of temper3) u.value = t;
    for (const [m, c] of steel3) {
      m.color.copy(c);
      m.userData.temper.value = t;
      m.emissive.copy(glow).multiplyScalar(0.015 * t);
    }
  }
  // Entry 4 goes cold but keeps its words: a quarter darker, where round 21's 0.45 sank its letters into the face.
  for (const [m, c] of dim4) m.color.copy(c).multiplyScalar(1 - 0.25 * t);
  // Labels sit under each seal, placed from the camera so they follow the seal on screen; each label's top edge is
  // its anchor, so a third line under entry 4 grows downward and the row's labels stay level.
  const v = new THREE.Vector3(), camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  up[0] = camUp.x; up[1] = camUp.y; up[2] = camUp.z;
  labels.forEach((el, i) => {
    const pv = pivots[i];
    if (!pv) { el.style.opacity = '0'; return; }
    v.copy(pv.position).addScaledVector(camUp, -1.18).project(camera);
    el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, 0)`;
    const from = labelAt && (Array.isArray(labelAt) ? labelAt : (narrow ? labelAt.narrow ?? labelAt.wide : labelAt.wide));
    el.style.opacity = from ? Math.min(1, Math.max(0, (p - from[i]) / LABEL_FADE)).toFixed(3) : '';
  });
}

// Type and labels follow the same timeline before the scene is live, so a fast scroll never shows stale words.
export function dom(p, mood) {
  if (!beats) return;
  for (const k of ['hero', 'b1', 'b1out', 'b2', 'b3', 'labels', 'mat', 'tamper']) beats.style.setProperty(`--${k}`, (mood[k] ?? 0).toFixed(3));
  beats.classList.toggle('is-broken', (mood.tamper ?? 0) >= 0.5);
}
