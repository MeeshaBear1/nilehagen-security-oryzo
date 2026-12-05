// build-record.mjs: signs the page's example record at build time. Its four entries go into index.html, so the console
// shows the record the seals carry with JavaScript off, with entry 4's verdict, and to media/seal/record.json, which the seal script
// strikes into the seals (scripts/seal/seal.py, in Blender). Run: node scripts/build-record.mjs   (Node 20 or newer)
// It reads the same gate.js the browser runs, so the static record, the seals and the live gate cannot drift apart.
// The times are fixed, so the hashes are the same on every run; only the signatures change with the key.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { REQUESTS, EXAMPLE, decide, makeSigner, Ledger, verifyRecord, stamp } from '../js/gate.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'index.html');
const LABELS = { allow: 'Allowed', deny: 'Refused', hold: 'Held for a person' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const short = (h) => `${h.slice(0, 8)}…${h.slice(-4)}`;

// The order the seals show: a refusal, a read, a payment held for a person, a destructive statement held for a person.
const ledger = new Ledger(await makeSigner());
for (const { key, at } of EXAMPLE) {
  const request = REQUESTS.find((r) => r.key === key);
  await ledger.append(request, decide(request), at);
}
if (await ledger.verify()) throw new Error('the example record does not verify');
const record = await ledger.export();
if (await verifyRecord(record)) throw new Error('the exported example record does not verify offline');

// The verdict shown is the newest entry's, as in the console: the drop held for a person.
const entry = ledger.entries.at(-1);
const request = REQUESTS.find((r) => r.key === EXAMPLE.at(-1).key);
const verdict = decide(request);
const verdictHtml = `
        <p class="gate-ask">${esc(request.agent)} asks: ${esc(request.label)}</p>
        <p class="gate-decision">${LABELS[verdict.decision]}</p>
        <p class="gate-why">${esc(verdict.why)}</p>
        <p class="gate-rule">Rule ${esc(verdict.rule)}, modelled on ${esc(verdict.source)}. Signed as entry ${entry.seq}.</p>
        `;
let html = await readFile(file, 'utf8');
// Each cell carries its column's name, read from the page's own header row, so a phone can show the row as a card.
const heads = [...html.match(/<thead>([\s\S]*?)<\/thead>/)[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
if (heads.length !== 8) throw new Error(`the record header has ${heads.length} columns, the row has 8`);
const L = (i) => ` data-label="${esc(heads[i])}"`;
const rowHtml = ledger.entries.map((e) => `
            <tr data-seq="${e.seq}"><td${L(0)}>${e.seq}</td><td${L(1)}>${stamp(e.at)}</td><td${L(2)}>${esc(e.agent)}</td><td${L(3)}>${esc(e.action)}</td><td${L(4)} data-decision="${e.decision}">${LABELS[e.decision]}</td><td${L(5)} class="mono" title="${e.hash}">${short(e.hash)}</td><td${L(6)} class="mono" title="${e.sig}">${short(e.sig)}</td><td${L(7)}></td></tr>`).join('') + `
            `;

const swap = (name, body) => {
  const re = new RegExp(`(<!--GATE:${name}-->)[\\s\\S]*?(<!--/GATE:${name}-->)`);
  if (!re.test(html)) throw new Error(`marker GATE:${name} not found in index.html`);
  html = html.replace(re, `$1${body}$2`);
};
swap('VERDICT', verdictHtml);
swap('ROWS', rowHtml);
html = html.replace(/(<div class="gate-verdict" data-gate-verdict)( data-decision="\w+")?/, `$1 data-decision="${verdict.decision}"`);
await writeFile(file, html);
await mkdir(join(root, 'media', 'seal'), { recursive: true });
await writeFile(join(root, 'media', 'seal', 'record.json'), JSON.stringify(record, null, 1) + '\n');
console.log(`signed entries 1-${record.entries.length} with ${record.alg}; entry 1 ${ledger.entries[0].hash}; index.html and media/seal/record.json updated`);
