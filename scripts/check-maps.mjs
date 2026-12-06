// check-maps.mjs: each seal file carries one texture, lossless. scripts/seal/seal.py packs the baked occlusion (R), the
// roughness (G: the face's wear and the lathes' profile, duller on the fillets and chamfers) and the metal (B) into one
// texture per file. A lossy WebP shares colour between neighbouring texels, so packed channels bleed into each other and
// smooth fields show as squares at 3x (review 14, finding 3); a lossless one (the VP8L chunk) keeps every channel whole.
// Also: the turned steel reads its roughness from that texture, so its fillets stay duller than its turned faces
// (review 14, finding 2: the polished edges clipped to white). Run by npm run check.
//   node scripts/check-maps.mjs [file.glb ...]   checks other files, so round 24's can be shown failing.
import { readFileSync } from 'node:fs';

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['media/seal/seal.glb', 'media/seal/chain.glb'];
const fails = [];
for (const f of files) {
  const b = readFileSync(f), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString('utf8'));
  const bin = 20 + n + 8, images = j.images ?? [];
  if (images.length !== 1) fails.push(`${f}: ${images.length} textures, where one carries occlusion, roughness and metal`);
  for (const [i, im] of images.entries()) {
    const v = j.bufferViews[im.bufferView], head = b.subarray(bin + (v.byteOffset ?? 0), bin + (v.byteOffset ?? 0) + 16).toString('latin1');
    if (!head.startsWith('RIFF') || head.slice(8, 16) !== 'WEBPVP8L') fails.push(`${f}: texture ${i} is ${JSON.stringify(head.slice(8, 16))}, not lossless WebP (WEBPVP8L)`);
  }
  const turned = (j.materials ?? []).find((m) => m.name === 'turned steel');
  if (!turned?.pbrMetallicRoughness?.metallicRoughnessTexture) fails.push(`${f}: the turned steel takes one roughness everywhere, with no texture for its fillets`);
}
// From round 33 the hub inside the inner groove is one finish: src/seal/scene.js may not ramp its grain between two
// radii inside HUB_EDGE. Round 32's ramp (TURN_CORE, 0.56 to 0.606) lifted the anisotropy from HUB_GRAIN to full strength
// in a band just inside the groove, which lit a white ring round a flat brown centre (review 22, finding 2).
//   SCENE=<file> node scripts/check-maps.mjs   reads another shader source, so round 32's can be shown failing.
const scene = readFileSync(process.env.SCENE ?? new URL('../src/seal/scene.js', import.meta.url), 'utf8');
const edge = +(scene.match(/HUB_EDGE = ([\d.]+)/)?.[1] ?? NaN);
const ramp = scene.match(/float turned = smoothstep\(\$\{(\w+)\[0\]/);
const band = ramp && scene.match(new RegExp(`const ${ramp[1]} = \\[([\\d.]+), ([\\d.]+)\\]`));
if (!(edge > 0)) fails.push('src/seal/scene.js: no HUB_EDGE, so the hub has no edge to keep its one finish inside');
else if (band && +band[1] < edge) fails.push(`src/seal/scene.js: the hub's grain ramps from radius ${band[1]} to ${band[2]}, inside the inner groove at ${edge}, which lights a ring round the hub`);
// From round 36 the grain's pole is a rounded tip: within AXIS_CORE of the axis the stretch fades and the roughness widens
// to the stretched lobe's (review 24 and 25, finding 2: the wedges pinched to a point behind the numeral 1). Measured on
// the close-up in build/instruments/r36/axis, 0.06 still meets in a point and 0.16 dulls the centre, so the core is held
// between 0.08 and 0.14 and the shader must use it.
const core = +(scene.match(/const AXIS_CORE = ([\d.]+);/)?.[1] ?? NaN);
if (!(core >= 0.08 && core <= 0.14)) fails.push(`src/seal/scene.js: AXIS_CORE is ${core}, outside 0.08 to 0.14, so the turned highlight ${core < 0.08 || !(core > 0) ? 'pinches to a point at the axis' : 'dulls the centre'}`);
else if (!/float keep = r2 \/ \(r2 \+ \$\{\(AXIS_CORE \*\* 2\)/.test(scene)) fails.push('src/seal/scene.js: AXIS_CORE is set and the shader never fades the stretch by it');
// From round 37 the fine engraving fades where its strokes fall under a pixel: the hash rings broke into dark ticks on the
// chain (review 26, finding 3). From round 38 it fades whole, colour and recess alike (review 27, finding 3: round 37's
// fade stopped at 75% of the colour and kept the recess's occlusion and normals, which left ghost ticks): FINE_MAX is 1,
// the stage's mood.fine drives it as well as the pixel, the occlusion fades out of the cut and its normals bend to the
// face's. Measured per CSS pixel (build/instruments/r38/span.txt), every first screen and turn stays under 0.01 along the
// footprint's long axis, so the size fade starts no lower than that and is whole by 0.02.
const lod = scene.match(/FINE_LOD = \[([\d.]+), ([\d.]+)\]/), fineMax = +(scene.match(/FINE_MAX = ([\d.]+)/)?.[1] ?? NaN);
if (!lod || +lod[1] < 0.01 || +lod[2] > 0.02 || +lod[1] >= +lod[2]) fails.push(`src/seal/scene.js: FINE_LOD is ${lod ? `${lod[1]} to ${lod[2]}` : 'unset'}, so the fine engraving ${lod ? 'fades on a first screen or the turn, or stays whole on a seal too small to read' : 'breaks into dark ticks wherever a pixel spans its strokes'}`);
{
  if (fineMax !== 1) fails.push(`src/seal/scene.js: FINE_MAX is ${fineMax}, so the faded engraving keeps ${Math.round((1 - fineMax) * 100)}% of its oxide as ghost ticks`);
  if (!/max\(fineMood, /.test(scene) || !/fineMood\.value = mood\.fine/.test(scene)) fails.push("src/seal/scene.js: the fade never reads the stage (mood.fine), so the desk's chain, too near the first screen's size, keeps its ticks");
  if (!/aoMapIntensity \* \(1\.0 - fineLod\)/.test(scene)) fails.push('src/seal/scene.js: the faded cut keeps its recess occlusion, a dark ring round every faded letter');
  if (!/normal = normalize\(mix\(normal, vTurnAxis, fineLod\)\)/.test(scene)) fails.push("src/seal/scene.js: the faded cut keeps its walls' normals, which catch the light as ticks");
}
if (fails.length) { for (const x of fails) console.error('FAIL', x); process.exit(1); }
console.log(`PASS ${files.length} seal files: one lossless texture each, and the turned steel reads its roughness from it; the hub keeps one finish inside radius ${edge}, and the grain's pole a rounded tip of radius ${core}; the fine engraving fades whole, by the stage and from ${lod[1]} to ${lod[2]} of the radius a pixel, occlusion and normals with it`);
