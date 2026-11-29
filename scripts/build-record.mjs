// build-record.mjs: signs entry 1 of the gate at build time and writes it into index.html, so the page shows a
// finished record with JavaScript off. Run: node scripts/build-record.mjs   (Node 20 or newer, no dependencies)
// It reads the same gate.js the browser runs, so the static record and the live one cannot drift apart.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { REQUESTS, decide, makeSigner, Ledger, verifyRecord } from '../js/gate.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'index.html');
const LABELS = { allow: 'Allowed', deny: 'Refused', hold: 'Held for a person' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const short = (h) => `${h.slice(0, 8)}…${h.slice(-4)}`;

const request = REQUESTS.find((r) => r.key === 'secret');
const verdict = decide(request);
const ledger = new Ledger(await makeSigner());
const entry = await ledger.append(request, verdict);
if (await ledger.verify()) throw new Error('the example record does not verify');
if (await verifyRecord(await ledger.export())) throw new Error('the exported example record does not verify offline');

const verdictHtml = `
        <p class="gate-ask">${esc(request.agent)} asks: ${esc(request.label)}</p>
        <p class="gate-decision">${LABELS[verdict.decision]}</p>
        <p class="gate-why">${esc(verdict.why)}</p>
        <p class="gate-rule">Rule ${esc(verdict.rule)}, modelled on ${esc(verdict.source)}. Signed as entry ${entry.seq}.</p>
        `;
const rowHtml = `
            <tr data-seq="${entry.seq}"><td>${entry.seq}</td><td>${entry.at.slice(11, 19)}</td><td>${esc(entry.agent)}</td><td>${esc(entry.action)}</td><td data-decision="${entry.decision}">${LABELS[entry.decision]}</td><td class="mono" title="${entry.hash}">${short(entry.hash)}</td><td class="mono" title="${entry.sig}">${short(entry.sig)}</td><td></td></tr>
            `;

let html = await readFile(file, 'utf8');
const swap = (name, body) => {
  const re = new RegExp(`(<!--GATE:${name}-->)[\\s\\S]*?(<!--/GATE:${name}-->)`);
  if (!re.test(html)) throw new Error(`marker GATE:${name} not found in index.html`);
  html = html.replace(re, `$1${body}$2`);
};
swap('VERDICT', verdictHtml);
swap('ROWS', rowHtml);
html = html.replace(/(<div class="gate-verdict" data-gate-verdict)( data-decision="\w+")?/, `$1 data-decision="${verdict.decision}"`);
await writeFile(file, html);
console.log(`signed entry ${entry.seq} (${verdict.decision}) with ${(await ledger.export()).alg}; index.html updated`);
