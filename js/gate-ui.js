// gate-ui.js: wires the gate to the page. Every string the reader sees is in LABELS or in gate.js.
// The page renders a finished example record without JavaScript; this script replaces it with a live one.
import { REQUESTS, EXAMPLE, decide, makeSigner, Ledger, verifyRecord, stamp } from './gate.js';

const LABELS = {
  allow: 'Allowed',
  deny: 'Refused',
  hold: 'Held for a person',
  approved: 'Approved by you',
  rejected: 'Rejected by you',
};

const $ = (root, sel) => root.querySelector(sel);
const el = (tag, attrs = {}, text) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};
const short = (h) => `${h.slice(0, 8)}…${h.slice(-4)}`;

export async function mountGate(root) {
  const list = $(root, '[data-gate-requests]');
  const verdict = $(root, '[data-gate-verdict]');
  const body = $(root, '[data-gate-record] tbody');
  const status = $(root, '[data-gate-status]');
  const algOut = $(root, '[data-gate-alg]');

  let signer = await makeSigner();
  let ledger = new Ledger(signer);
  const edited = new Set();
  // The entry whose verdict is on screen, and the first entry the last check found broken (0 while the chain holds).
  // A held entry past the break can no longer be approved or rejected: its answer would be signed onto a broken chain.
  let shown = 0;
  let brokenAt = 0;
  algOut.textContent = signer.alg;
  // Each cell carries its column's name from the header row, so a phone can show a row as a labelled card.
  const heads = [...root.querySelectorAll('[data-gate-record] thead th')].map((th) => th.textContent.trim());
  // The eight requests stand open on a wide screen; on a phone they fold under "Pick another request".
  const pick = list.closest('details');
  if (pick && matchMedia('(max-width: 62rem)').matches) pick.open = false;

  function renderRecord() {
    body.replaceChildren();
    for (const e of ledger.entries) {
      const tr = el('tr', { 'data-seq': String(e.seq) });
      if (edited.has(e.seq)) tr.dataset.edited = 'true';
      tr.append(
        el('td', {}, String(e.seq)),
        el('td', {}, stamp(e.at)),
        el('td', {}, e.agent),
        el('td', {}, e.action),
        el('td', { 'data-decision': e.decision }, LABELS[e.decision] || e.decision),
        el('td', { class: 'mono', title: e.hash, 'aria-label': e.hash, 'data-hex': short(e.hash) }),
        el('td', { class: 'mono', title: e.sig, 'aria-label': e.sig, 'data-hex': short(e.sig) }),
      );
      const cell = el('td');
      const flip = e.decision === 'allow' || e.decision === 'approved' ? 'deny' : 'allow';
      const b = el('button', { type: 'button', class: 'gate-rewrite', 'aria-label': `Rewrite entry ${e.seq} as ${LABELS[flip].toLowerCase()}` }, 'Rewrite');
      // A rewritten entry stays rewritten until Start Over, and an entry past a break is never read by the check.
      if (edited.has(e.seq)) { b.disabled = true; b.textContent = 'Rewritten'; b.setAttribute('aria-label', `Entry ${e.seq} is rewritten`); }
      else if (brokenAt && e.seq > brokenAt) { b.disabled = true; b.setAttribute('aria-label', `Entry ${e.seq} sits past the break`); }
      b.addEventListener('click', () => {
        ledger.tamper(e.seq, 'decision', flip);
        edited.add(e.seq);
        // Until an entry is rewritten the Rewrite buttons lead; after it, Check the Record does (css: [data-edited]).
        root.dataset.edited = 'true';
        renderRecord();
        say(`Entry ${e.seq} now reads ${LABELS[flip]}. Its hash and signature are unchanged. Check the record.`);
      });
      cell.append(b);
      tr.append(cell);
      [...tr.cells].forEach((td, i) => td.setAttribute('data-label', heads[i] ?? ''));
      body.append(tr);
    }
  }

  // The status line stands in the open under the buttons, so its first instruction and every check's answer show.
  function say(text, tone = 'info') {
    status.dataset.tone = tone;
    status.textContent = text;
  }

  function showVerdict(request, v, entry) {
    shown = entry.seq;
    verdict.replaceChildren();
    verdict.dataset.decision = v.decision;
    verdict.append(
      el('p', { class: 'gate-ask' }, `${request.agent} asks: ${request.label}`),
      el('p', { class: 'gate-decision' }, LABELS[v.decision]),
      el('p', { class: 'gate-why' }, v.why),
      el('p', { class: 'gate-rule' }, `Rule ${v.rule}, modelled on ${v.source}. Signed as entry ${entry.seq}.`),
    );
    if (v.decision === 'hold') {
      const row = el('div', { class: 'gate-review' });
      const yes = el('button', { type: 'button', class: 'gate-approve' }, 'Approve as the reviewer');
      const no = el('button', { type: 'button', class: 'gate-reject' }, 'Reject');
      const answer = async (ok) => {
        yes.disabled = no.disabled = true;
        const a = await ledger.resolve(entry.seq, ok, 'you');
        renderRecord();
        say(`Your ${ok ? 'approval' : 'rejection'} is signed as entry ${a.seq}, pointing at entry ${entry.seq}.`);
      };
      yes.addEventListener('click', () => answer(true));
      no.addEventListener('click', () => answer(false));
      if (brokenAt && entry.seq > brokenAt) yes.disabled = no.disabled = true;
      row.append(yes, no);
      verdict.append(row);
    }
  }

  // After a check finds a break, the banner turns to the broken entry and no request stays pressed (review 14, finding 4).
  function showBroken(broken) {
    const e = ledger.entries.find((x) => x.seq === broken.seq);
    const last = ledger.entries.length;
    const rest = last > broken.seq ? `, so ${last === broken.seq + 1 ? `entry ${last} is` : `entries ${broken.seq + 1} to ${last} are`} not reached` : '';
    shown = 0;
    list.querySelectorAll('button[data-key]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    verdict.replaceChildren();
    verdict.dataset.decision = 'broken';
    verdict.append(
      el('p', { class: 'gate-ask' }, `Entry ${e.seq}, ${e.agent}: ${e.action}`),
      el('p', { class: 'gate-decision' }, `Broken at entry ${broken.seq}`),
      el('p', { class: 'gate-why' }, `${broken.reason[0].toUpperCase()}${broken.reason.slice(1)}${rest}.`),
    );
  }

  async function ask(request, at) {
    // The request just sent stays pressed, so the reader can see which one the verdict answers.
    list.querySelectorAll('button[data-key]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === request.key)));
    const v = decide(request);
    const entry = await ledger.append(request, v, at);
    renderRecord();
    showVerdict(request, v, entry);
    if (brokenAt && v.decision === 'hold') say(`Entry ${entry.seq} sits past the break at entry ${brokenAt}, so it cannot be approved until Start Over restores the record.`, 'fail');
    const row = $(body, `tr[data-seq="${entry.seq}"]`);
    if (row) row.dataset.fresh = 'true';
  }

  list.replaceChildren();
  for (const r of REQUESTS) {
    const li = el('li');
    const b = el('button', { type: 'button', 'data-key': r.key, 'aria-pressed': 'false', 'aria-label': `${r.agent} asks: ${r.label}` });
    b.append(el('span', { class: 'gate-agent' }, r.agent), el('span', { class: 'gate-label' }, r.label));
    b.addEventListener('click', () => ask(r));
    li.append(b);
    list.append(li);
  }

  $(root, '[data-gate-check]').addEventListener('click', async () => {
    const broken = await ledger.verify();
    brokenAt = broken ? broken.seq : 0;
    // Once the chain is broken, Start Over is the way back and takes the accent (css: [data-broken]).
    if (broken) root.dataset.broken = 'true'; else delete root.dataset.broken;
    renderRecord();
    if (!ledger.entries.length) return say('The record is empty. Send a request through the gate first.');
    if (!broken) return say(`Every link holds: ${ledger.entries.length} entries, signed with ${signer.alg} in this browser.`, 'ok');
    const tr = $(body, `tr[data-seq="${broken.seq}"]`);
    if (tr) tr.dataset.broken = 'true';
    // The check stops at the first broken entry, so nothing after it was read.
    body.querySelectorAll('tr').forEach((r) => { if (+r.dataset.seq > broken.seq) r.dataset.unreached = 'true'; });
    showBroken(broken);
    // The line names the break as well as the way back: on a phone the banner may stand above the screen (review 15).
    say(`Broken at entry ${broken.seq}. Start Over restores it, or pick another request.`, 'fail');
  });

  $(root, '[data-gate-download]').addEventListener('click', async () => {
    const record = await ledger.export();
    const self = await verifyRecord(record);
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'gate-record.json' });
    document.body.append(a);
    a.click();
    a.remove();
    say(self
      ? `Downloaded. It will fail offline at entry ${self.seq}, as it does here.`
      : 'Downloaded. Run node verify.mjs gate-record.json from the repository to check it on your own machine.');
  });

  // The example record: the four entries the seals carry, at their pinned times, so each hash is the one struck on its
  // seal, and the verdict shown is entry 4's, the drop held for a person. Only entries from 5 on take the reader's clock.
  async function seed() {
    for (const e of EXAMPLE) await ask(REQUESTS.find((r) => r.key === e.key), e.at);
  }

  $(root, '[data-gate-reset]').addEventListener('click', async () => {
    signer = await makeSigner();
    ledger = new Ledger(signer);
    edited.clear();
    brokenAt = 0;
    delete root.dataset.edited;
    delete root.dataset.broken;
    list.querySelectorAll('button[data-key]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    algOut.textContent = signer.alg;
    await seed();
    say('A new signing key was made in this browser, and the record starts again from the four entries on the seals.');
  });

  root.dataset.live = 'true';
  await seed();
  say('Rewrite entry 3 as the seals showed it and check the record, or pick another request.');
}
