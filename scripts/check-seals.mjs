// check-seals.mjs: the seals carry the record the console makes. Run by npm run check.
// Rebuilds entries 1 to 4 from gate.js's EXAMPLE and compares each hash, parent and answer with what
// scripts/seal/seal.py struck into the GLBs (written as node extras beside the engraving it cuts),
// with media/seal/record.json, with the seal labels and the static rows in index.html, and checks that the
// console opens on all four entries at their pinned times. Exit 1 names every mismatch.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as gateJs from '../js/gate.js';
const { REQUESTS, EXAMPLE, decide, makeSigner, Ledger, canonical, verifyRecord } = gateJs;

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
  // From round 30 each caption names the rule its seal answered under, read from the record, since the engraved name is
  // too small to read at four across (review 19, finding 3).
  const rule = html.match(new RegExp(`data-seal-label="${e.seq}"[^]*?</li>`))?.[0].match(/<span class="mono seal-rule">([^<]*)<\/span>/)?.[1];
  const want = record.entries[e.seq - 1]?.rule;
  if (rule !== want) fails.push(`index.html seal label ${e.seq} names the rule ${rule ?? 'nothing'}, the record says ${want}`);
}
const tampered = struck.get('seal-3-face-rewritten');
if (!tampered || tampered.hash !== gate.entries[2].hash || tampered.decision === gate.entries[2].decision) {
  fails.push('seal 3: the rewritten face must keep entry 3\'s hash and strike a different answer');
}
// The console, and the page without JavaScript, open on all four entries the seals carry (review 10, finding 7):
// a record shorter than the seals, or a later entry stamped with the reader's clock, shows hashes no seal carries.
const rows = [...html.matchAll(/<tr data-seq="(\d+)">[\s\S]*?title="([0-9a-f]{64})"/g)];
if (rows.length !== gate.entries.length) fails.push(`index.html shows ${rows.length} static rows, the seals carry ${gate.entries.length}`);
for (const e of gate.entries) {
  const row = rows.find((m) => +m[1] === e.seq)?.[2];
  if (row !== e.hash) fails.push(`index.html static row ${e.seq} reads ${short(row)}, the gate computes ${short(e.hash)}`);
}
if (!read('js/gate-ui.js').toString().includes('for (const e of EXAMPLE) await ask(REQUESTS.find((r) => r.key === e.key), e.at)')) {
  fails.push('js/gate-ui.js must open the console on every EXAMPLE entry at its pinned time');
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

// The record's clock runs forward. The example entries are pinned in order; a reader's own entry lands after the last
// of them even when the reader's clock is behind the record; and every time the record shows carries its day, so an
// entry made the next morning never reads as earlier than one made the evening before.
for (let i = 1; i < EXAMPLE.length; i++) if (!(EXAMPLE[i].at > EXAMPLE[i - 1].at)) fails.push(`example entry ${i + 1} is pinned at ${EXAMPLE[i].at}, not after entry ${i}`);
{
  const live = new Ledger(await makeSigner());
  for (const { key, at } of EXAMPLE) { const r = REQUESTS.find((x) => x.key === key); await live.append(r, decide(r), at); }
  const RealDate = Date, behind = '2026-01-01T00:00:00.000Z';
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [behind])); } static now() { return RealDate.parse(behind); } };
  try { await live.append(REQUESTS[1], decide(REQUESTS[1])); await live.append(REQUESTS[2], decide(REQUESTS[2])); } finally { globalThis.Date = RealDate; }
  await live.append(REQUESTS[3], decide(REQUESTS[3]));
  live.entries.forEach((e, i) => { if (i && !(e.at > live.entries[i - 1].at)) fails.push(`live entry ${e.seq} is stamped ${e.at}, not after entry ${i} at ${live.entries[i - 1].at}`); });
  const stamp = gateJs.stamp;
  if (typeof stamp !== 'function') fails.push('js/gate.js must export stamp(), the one way the record shows a time');
  else {
    if (stamp('2026-12-02T17:00:01.000Z') === stamp('2026-12-03T17:00:01.000Z')) fails.push('the record\'s shown time must carry its day');
    const cell = html.match(/<tr data-seq="1"><td[^>]*>1<\/td><td[^>]*>([^<]*)<\/td>/)?.[1];
    if (cell !== stamp(EXAMPLE[0].at)) fails.push(`index.html static row 1 shows the time "${cell}", the record stamps "${stamp(EXAMPLE[0].at)}"`);
    if (!/el\('td', \{\}, stamp\(e\.at\)\)/.test(read('js/gate-ui.js').toString())) fails.push('js/gate-ui.js must show each entry\'s time with stamp()');
  }
}

if (fails.length) { for (const f of fails) console.error('FAIL', f); process.exit(1); }
console.log(`PASS seals 1 to 4 carry the gate's hashes: ${gate.entries.map((e) => short(e.hash)).join(' ')}`);
