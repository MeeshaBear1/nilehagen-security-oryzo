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
if (fails.length) { for (const x of fails) console.error('FAIL', x); process.exit(1); }
console.log(`PASS ${files.length} seal files: one lossless texture each, and the turned steel reads its roughness from it`);
