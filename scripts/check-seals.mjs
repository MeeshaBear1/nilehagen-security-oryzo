// check-seals.mjs: the seals carry the record the console makes. Run by npm run check.
// Rebuilds entries 1 to 4 from gate.js's EXAMPLE and compares each hash, parent and answer with what
// scripts/seal/build-seal.mjs struck into the GLBs (written as node extras beside the engraving it draws),
// with media/seal/record.json, with the seal labels and the static first row in index.html, and checks that the
// console opens on entry 1 at its pinned time. Exit 1 names every mismatch.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { REQUESTS, EXAMPLE, decide, makeSigner, Ledger, canonical, verifyRecord } from '../js/gate.js';

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const short = (h) => String(h).slice(0, 8);
const fails = [];

const gate = new Ledger(await makeSigner());
for (const { key, at } of EXAMPLE) {
  const r = REQUESTS.find((x) => x.key === key);
  await gate.append(r, decide(r), at);
}

// Every node's extras.struck, by node name, from both scene files.
const struck = new Map();
for (const file of ['media/seal/seal.glb', 'media/seal/chain.glb']) {
  const b = read(file), n = b.readUInt32LE(12);
  for (const node of JSON.parse(b.subarray(20, 20 + n).toString('utf8')).nodes ?? []) {
    if (node.extras?.struck) struck.set(node.name, node.extras.struck);
  }
}
const record = JSON.parse(read('media/seal/record.json'));
const html = read('index.html').toString();

for (const e of gate.entries) {
  const s = struck.get(`seal-${e.seq}`);
  if (!s) { fails.push(`seal ${e.seq}: nothing struck is recorded in its GLB node`); continue; }
  if (s.hash !== e.hash) fails.push(`seal ${e.seq}: struck ${short(s.hash)}, the gate computes ${short(e.hash)}`);
  if (s.prev !== e.prev) fails.push(`seal ${e.seq}: struck parent ${short(s.prev)}, the gate computes ${short(e.prev)}`);
  if (s.decision !== e.decision) fails.push(`seal ${e.seq}: struck ${s.decision}, the gate answers ${e.decision}`);
  if (record.entries[e.seq - 1]?.hash !== e.hash) fails.push(`media/seal/record.json entry ${e.seq} is not the gate's`);
  const label = html.match(new RegExp(`data-seal-label="${e.seq}"[\\s\\S]*?<span class="mono">([0-9a-f]{8})</span>`))?.[1];
  if (label !== short(e.hash)) fails.push(`index.html seal label ${e.seq} reads ${label}, the gate computes ${short(e.hash)}`);
}
const tampered = struck.get('seal-3-face-rewritten');
if (!tampered || tampered.hash !== gate.entries[2].hash || tampered.decision === gate.entries[2].decision) {
  fails.push('seal 3: the rewritten face must keep entry 3\'s hash and strike a different answer');
}
const row = html.match(/<tr data-seq="1">[\s\S]*?title="([0-9a-f]{64})"/)?.[1];
if (row !== gate.entries[0].hash) fails.push(`index.html static row 1 reads ${short(row)}, the gate computes ${short(gate.entries[0].hash)}`);
if (!read('js/gate-ui.js').toString().includes('ask(REQUESTS.find((r) => r.key === EXAMPLE[0].key), EXAMPLE[0].at)')) {
  fails.push('js/gate-ui.js must open the console on EXAMPLE[0] at its pinned time');
}

// The tamper beat says what the verifier reports: rewrite entry 3 and the check stops there, entry 4 unread; re-hash
// it and the check still stops at entry 3, on the signature.
const pristine = await gate.export();
const forged = JSON.parse(JSON.stringify(pristine));
const { hash: _h, sig: _s, ...b3 } = forged.entries[2];
b3.decision = 'allow';
forged.entries[2] = { ...b3, hash: createHash('sha256').update(canonical(b3)).digest('hex'), sig: forged.entries[2].sig };
const onSig = await verifyRecord(forged);
gate.tamper(3, 'decision', 'allow');
const cut = await gate.verify();
const says = (line) => { if (!html.includes(line)) fails.push(`index.html must say what the verifier reports: "${line}"`); };
if (!cut || cut.seq !== 3) fails.push(`a rewritten entry 3 must stop the check at entry 3, the verifier stopped at ${cut?.seq}`);
else {
  says(`Broken at entry ${cut.seq}: ${cut.reason}.`);
  says(`The check stops at entry ${cut.seq}, so entry ${cut.seq + 1} is never reached.`);
}
if (!onSig || onSig.seq !== 3 || !/signature/.test(onSig.reason)) fails.push('a re-hashed entry 3 must fail at entry 3 on its signature');
else says('Re-hash entry 3 to hide the change and the check still stops there, because the signature no longer fits the new hash.');
if (!html.includes('<span class="seal-unreached">')) fails.push('seal 4\'s label must say it is not reached once entry 3 breaks');

if (fails.length) { for (const f of fails) console.error('FAIL', f); process.exit(1); }
console.log(`PASS seals 1 to 4 carry the gate's hashes: ${gate.entries.map((e) => short(e.hash)).join(' ')}`);
