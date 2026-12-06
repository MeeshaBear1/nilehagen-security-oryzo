// main.js: mounts the seal stage, the gate and the scroll behaviour. Everything here is an enhancement:
// without it the page is final, and under prefers-reduced-motion nothing below moves.
// The reveal, smooth scroll, chapter pill, strip and depth drift are the Loft recipes smooth-scroll, split-reveal,
// chapter-pill, work-rows and depth-parallax, ported by hand to plain DOM (see build/LOFT.md).
import { mountGate } from './gate-ui.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 62rem) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---- The seal: the 3D stage loads only with motion allowed and WebGL 2 present; otherwise its stills stand ----------
const stage = $('[data-stage="seal"]');
const gl2 = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
if (stage && !reduce && gl2()) {
  // In scroll mode the pinned scene is a picture behind the words; the still's caption, kept for screen readers, says what it shows.
  const pin = $('.stage-pin', stage);
  stage.classList.add('is-scroll');
  pin.setAttribute('aria-hidden', 'true');
  // Whatever drops the stage back to its still (a failed import, a renderer error), the picture speaks again.
  new MutationObserver(() => stage.classList.contains('is-still') && pin.removeAttribute('aria-hidden')).observe(stage, { attributes: true, attributeFilter: ['class'] });
  import('./stage/seal.js').catch(() => stage.classList.add('is-still'));
} else stage?.classList.add('is-still');

// ---- The gate -------------------------------------------------------------------------------------------------
const gate = $('[data-gate]');
if (gate) {
  mountGate(gate).then(() => { window.__gateReady = true; }, (e) => { window.__gateError = String(e); });
}

// ---- Dock and pill: on a desk-width screen the name and the links stay as the page scrolls; narrower ones fold the
// links under Menu. The pill names the chapter beside the name once the page has scrolled. -----------------------
const dock = $('[data-dock]');
const toggle = $('[data-dock-toggle]');
const menu = $('[data-dock-menu]');
const pill = $('[data-pill]');
const pillLabel = $('[data-pill-label]');
const gateSheet = $('.chapter--gate');
function setMenu(open) {
  if (!menu) return;
  menu.hidden = !open;
  toggle?.setAttribute('aria-expanded', String(open));
}
toggle?.addEventListener('click', () => setMenu(menu.hidden));
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); toggle?.focus(); } });
let grace = 0;
if (matchMedia('(hover: hover)').matches && dock) {
  dock.addEventListener('pointerenter', () => { clearTimeout(grace); if (dock.dataset.state === 'closed') setMenu(true); });
  dock.addEventListener('pointerleave', () => { grace = setTimeout(() => { if (!dock.matches(':focus-within')) setMenu(false); }, 200); });
}
function chrome() {
  const y = scrollY;
  const closed = y > 80;
  if (dock) dock.dataset.state = matchMedia('(min-width: 62.01rem)').matches ? 'open' : 'closed';
  if (!closed) setMenu(false);
  pill?.classList.toggle('is-on', closed && matchMedia('(min-width: 48rem)').matches);
  // Past the first screen a shade sits behind the top bar, so nothing reads through its words (css: .is-scrolled).
  document.documentElement.classList.toggle('is-scrolled', closed);
  // Once the console sheet reaches the top, the shade becomes a solid band and the daylight falls on the chapters (css:
  // .is-banded). The sheet covers the pinned stage before it unpins, so nothing of the stage passes behind the band.
  const sheet = gateSheet?.getBoundingClientRect();
  document.documentElement.classList.toggle('is-banded', (sheet?.top ?? Infinity) < 76);
  // The sheet's own daylight is drawn only while the sheet is on screen (css: .is-sheet .sky).
  document.documentElement.classList.toggle('is-sheet', !!sheet && sheet.top < innerHeight && sheet.bottom > 0);
}
addEventListener('scroll', chrome, { passive: true });
addEventListener('resize', chrome);
chrome();

const chapters = $$('[data-chapter]');
const links = $$('[data-dock-link]');
const marks = new Map(links.map((a) => [a.getAttribute('href'), a]));
if (pillLabel && 'IntersectionObserver' in window) {
  // The label names the last chapter that spans the screen's middle line, read from the page each time, not from the order
  // the observer reported: the console's sheet lies over the stage's last screen, so both span the middle line there, and
  // a jump back to the chain left the label on THE GATE (review 16, finding 5).
  const io = new IntersectionObserver(() => {
    const mid = innerHeight / 2;
    const at = chapters.filter((c) => { const r = c.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }).pop();
    if (!at) return;
    const name = at.dataset.chapter;
    if (pillLabel.textContent !== name) {
      if (reduce) pillLabel.textContent = name;
      else {
        pillLabel.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -60%', opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = () => {
          pillLabel.textContent = name;
          pillLabel.animate([{ translate: '0 60%', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        };
      }
    }
    links.forEach((a) => a.removeAttribute('aria-current'));
    const key = ['The Gate', 'The Controls', 'The Proof', 'The Terms', 'Talk to Nile'].indexOf(name);
    if (key >= 0) links[key]?.setAttribute('aria-current', 'true');
  }, { rootMargin: '-50% 0px -50% 0px' });
  chapters.forEach((c) => io.observe(c));
}

// ---- Type a line, read its hash --------------------------------------------------------------------------------
const lf = $('[data-line-form]');
if (lf && globalThis.crypto?.subtle) {
  lf.hidden = false;
  const out = $('[data-line-out]', lf);
  $('[data-line-in]', lf).addEventListener('input', async (e) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e.target.value));
    out.textContent = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  });
}

if (!reduce) {
  // ---- Smooth scroll, desktop only ----------------------------------------------------------------------------
  if (wide) {
    import('../vendor/lenis.mjs').then(({ default: Lenis }) => {
      const lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1, anchors: true, autoRaf: true });
      window.__lenis = lenis;
      document.documentElement.classList.add('lenis');
    }).catch(() => {});
  }

  // ---- Lines rise into place: 0.9 s, power3.out, 0.08 s between lines ---------------------------------------------
  const EASE = 'cubic-bezier(0.25, 1, 0.5, 1)';
  const split = (el) => {
    if (el.dataset.split === 'done') return;
    const text = el.textContent.trim();
    const words = text.split(/\s+/);
    el.setAttribute('aria-label', text);
    el.replaceChildren(...words.flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; s.style.display = 'inline-block'; return i ? [document.createTextNode(' '), s] : [s]; }));
    const spans = $$('span', el);
    const lines = [];
    let top = null;
    for (const s of spans) { if (top === null || Math.abs(s.offsetTop - top) > 4) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s); }
    el.replaceChildren(...lines.map((ln) => {
      const mask = document.createElement('span'); mask.className = 'line-mask'; mask.setAttribute('aria-hidden', 'true');
      const line = document.createElement('span'); line.className = 'line is-armed'; line.textContent = ln.map((s) => s.textContent).join(' ');
      mask.append(line); return mask;
    }));
    el.dataset.split = 'done';
  };
  const reveal = (el) => {
    const lines = $$('.line', el);
    lines.forEach((l, i) => {
      const a = l.animate([{ translate: '0 125%' }, { translate: '0 0' }], { duration: 900, easing: EASE, delay: i * 80, fill: 'backwards' });
      a.onfinish = () => l.classList.remove('is-armed');
      l.classList.remove('is-armed');
    });
  };
  const targets = $$('[data-split]');
  const arm = () => document.fonts.ready.then(() => {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { io.unobserve(en.target); reveal(en.target); }
    // A heading starts to rise three tenths of a screen before it enters, so its lines are up by the time the reader
    // meets them: round 27 waited until it stood 12 percent inside and round 28 started a tenth below, and the strips
    // still caught a heading's second line unrisen as it entered (reviews 17 and 18, finding 1).
    }, { rootMargin: '0px 0px 30% 0px' });
    targets.forEach((t) => { split(t); io.observe(t); });
  });
  arm();

  document.documentElement.classList.add('is-staged');

  // ---- Work strip: the tiles of each chapter slide under the wheel, a step ahead of the page ---------------------
  if (wide) {
    const rows = $$('.tiles');
    const slide = () => {
      for (const r of rows) {
        const b = r.getBoundingClientRect();
        const mid = (b.top + b.height / 2) / innerHeight - 0.5;
        r.style.setProperty('--slide', `${(mid * -24).toFixed(1)}px`);
      }
    };
    rows.forEach((r) => { r.style.translate = '0 var(--slide, 0px)'; });
    addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true });
    slide();
  }

  // ---- Travel, on every screen: the contract photograph, the plain label and the doors move a step behind the page
  // (motion ledger R12, R36, R52). The offset already applied is taken back out before measuring, so nothing feeds back.
  const movers = $$('[data-travel]');
  const travel = () => {
    for (const m of movers) {
      const b = m.getBoundingClientRect();
      const mid = Math.max(-0.6, Math.min(0.6, (b.top - (+m.dataset.y || 0) + b.height / 2) / innerHeight - 0.5));
      m.dataset.y = (-mid * m.dataset.travel).toFixed(1);
      m.style.translate = `0 ${m.dataset.y}px`;
    }
  };
  addEventListener('scroll', () => requestAnimationFrame(travel), { passive: true });
  travel();

  // ---- The check at rest: a marker steps through the record's rows once a second ---------------------------------
  let at = 0;
  setInterval(() => { const r = $$('[data-gate-record] tbody tr'); r.forEach((x, i) => x.classList.toggle('is-checking', i === at % r.length)); at++; }, 1000);

  // ---- Tiles, documents and the closing doors arrive staggered (the doors are R62) ------------------
  const arrive = $$('.tile, .doc-card, .doors .btn');
  arrive.forEach((el) => el.style.setProperty('--i', String([...el.parentElement.children].indexOf(el))));
  const io2 = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-in'); io2.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  arrive.forEach((el) => io2.observe(el));
  // ---- The diagrams draw as their chapter crosses the screen -------------------------------------------------------
  const figs = $$('.chapter-fig');
  $$('.diagram .line').forEach((p) => p.setAttribute('pathLength', '1'));
  document.documentElement.classList.add('is-drawn');
  const draw = () => { for (const f of figs) { const r = f.getBoundingClientRect(); f.style.setProperty('--draw', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75))).toFixed(3)); } };
  addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true }); draw();
  // From round 28 a short pulse runs along each connector in the direction the record flows, on its own clock, and shows
  // once its line has drawn (review 17, finding 5: the chapters read as 88 to 90 percent still across four seconds). The
  // document's ruled lines and the dashed links keep still; a reader who asks for less motion never reaches this block.
  $$('.diagram path.line:not([stroke-dasharray])').filter((p) => p.getAttribute('d').split('M').length === 2).forEach((p, i) => {
    // A dash of D units in a gap of the line's length plus D, so it enters from before the line's start and leaves past
    // its end; then it rests for the last 30 percent of its period. It travels at 120 units a second, and no faster
    // than its own length in 1.6 s on the shortest connectors. From round 31 the dash is 40 units, and a period that
    // would bring the pulse back within a tenth of where it was 4 s earlier is stretched by a fifth, so two looks 4 s
    // apart never find every pulse in one place (review 20, finding 5).
    const D = 40, q = p.cloneNode(), len = p.getTotalLength(), run = Math.max(1600, (len + 2 * D) / 0.12);
    const turns = (4000 * 0.7) / run, travel = Math.abs(turns - Math.round(turns)) < 0.1 ? run * 1.2 : run;
    q.setAttribute('class', 'pulse'); q.removeAttribute('pathLength'); q.setAttribute('aria-hidden', 'true');
    q.style.strokeDasharray = `${D} ${(len + D).toFixed(1)}`;
    p.after(q);
    q.animate([{ strokeDashoffset: len + 3 * D }, { strokeDashoffset: 2 * D, offset: 0.7 }, { strokeDashoffset: 2 * D }], { duration: travel / 0.7, delay: i * 500, iterations: Infinity });
  });

}
if (!reduce) {
  // The same mat under a slow lamp: our own generated loop, a still until it can play.
  const v = $('.mat-loop');
  if (v) {
    v.src = '/video/mat-loop.mp4';
    new IntersectionObserver((e) => { e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  }
}
