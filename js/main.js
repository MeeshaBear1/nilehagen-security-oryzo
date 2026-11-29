// main.js: mounts the gate and the scroll behaviour. Everything here is an enhancement:
// without it the page is final, and under prefers-reduced-motion nothing below moves.
// The reveal, smooth scroll, chapter pill, strip and depth drift are the Loft recipes smooth-scroll, split-reveal,
// chapter-pill, work-rows and depth-parallax, ported by hand to plain DOM (see build/LOFT.md).
import { mountGate } from './gate-ui.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 62rem) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---- The gate -------------------------------------------------------------------------------------------------
const gate = $('[data-gate]');
if (gate) {
  mountGate(gate).then(() => { window.__gateReady = true; }, (e) => { window.__gateError = String(e); });
}

// ---- Dock and pill: the dock opens on the first screen and closes as the page scrolls --------------------------
const dock = $('[data-dock]');
const toggle = $('[data-dock-toggle]');
const menu = $('[data-dock-menu]');
const pill = $('[data-pill]');
const pillLabel = $('[data-pill-label]');
const hero = $('.hero');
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
  if (dock) dock.dataset.state = (closed || !matchMedia('(min-width: 48rem)').matches) ? 'closed' : 'open';
  if (!closed) setMenu(false);
  pill?.classList.toggle('is-on', closed && matchMedia('(min-width: 48rem)').matches);
}
addEventListener('scroll', chrome, { passive: true });
addEventListener('resize', chrome);
chrome();

const chapters = $$('[data-chapter]');
const links = $$('[data-dock-link]');
const marks = new Map(links.map((a) => [a.getAttribute('href'), a]));
if (pillLabel && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const name = en.target.dataset.chapter;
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
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  chapters.forEach((c) => io.observe(c));
}

// ---- Key chip: names the record's key, appears once the reader leaves the first screen -----------------------------
const chip = $('[data-key-tab]');
if (chip) {
  chip.textContent = `Signed with ${$('[data-gate-alg]')?.textContent || 'Ed25519'}`;
  const chipOn = () => chip.classList.toggle('is-on', scrollY > innerHeight * 0.2);
  addEventListener('scroll', chipOn, { passive: true }); chipOn();
  const termsEl = $('#terms');
  if (termsEl && !reduce && 'IntersectionObserver' in window) new IntersectionObserver((e) => { if (e[0].isIntersecting) { chip.classList.remove('is-pulse'); void chip.offsetWidth; chip.classList.add('is-pulse'); } }, { threshold: 0.3 }).observe(termsEl);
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

if (reduce) {
  // Reduced motion keeps the same page length and pins; nothing moves, the photograph just stays put.
  const pin0 = $('.gate-pin');
  document.documentElement.classList.add('is-staged');
  const place = () => {
    if (pin0) hero.style.setProperty('--stick', `${Math.min(0, innerHeight - pin0.offsetHeight - 24)}px`);
    hero.style.setProperty('--py', `${Math.max(0, Math.min(scrollY, hero.offsetHeight - innerHeight))}px`);
  };
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); place();
} else {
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
      const a = l.animate([{ translate: '0 105%' }, { translate: '0 0' }], { duration: 900, easing: EASE, delay: i * 80, fill: 'backwards' });
      a.onfinish = () => l.classList.remove('is-armed');
      l.classList.remove('is-armed');
    });
  };
  const targets = $$('[data-split]');
  const arm = () => document.fonts.ready.then(() => {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { io.unobserve(en.target); reveal(en.target); }
    }, { rootMargin: '0px 0px -12% 0px' });
    targets.forEach((t) => { split(t); io.observe(t); });
  });
  arm();

  // ---- The first scene: --p runs 0 to 1 over the first 85% of a screen of scrolling, and reverses with the wheel ----
  const pin = $('.gate-pin');
  document.documentElement.classList.add('is-staged');
  const stick = () => { if (pin) hero.style.setProperty('--stick', `${Math.min(0, innerHeight - pin.offsetHeight - 24)}px`); };
  let tick = false;
  const drift = () => {
    tick = false;
    if (!hero) return;
    hero.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / (innerHeight * 0.85))).toFixed(4));
    hero.style.setProperty('--py', `${Math.max(0, Math.min(scrollY, hero.offsetHeight - innerHeight))}px`);
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(drift); } }, { passive: true });
  addEventListener('resize', () => { stick(); drift(); });
  stick(); drift();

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

  // ---- The check at rest: a marker steps through the record's rows once a second ---------------------------------
  let at = 0;
  setInterval(() => { const r = $$('[data-gate-record] tbody tr'); r.forEach((x, i) => x.classList.toggle('is-checking', i === at % r.length)); at++; }, 1000);

  // ---- The warm key light leans toward the pointer ------------------------------------------------------------------
  const lean = (e) => { hero?.style.setProperty('--lx', `${((e.clientX / innerWidth - 0.5) * 16).toFixed(1)}px`); hero?.style.setProperty('--ly', `${((e.clientY / innerHeight - 0.5) * 16).toFixed(1)}px`); };
  addEventListener('pointermove', lean, { passive: true });
  addEventListener('pointerdown', lean, { passive: true });

  // ---- Tiles and documents arrive staggered and lag the wheel at speed -------------------------------------------
  const arrive = $$('.tile, .doc-card');
  arrive.forEach((el) => el.style.setProperty('--i', String([...el.parentElement.children].indexOf(el))));
  const io2 = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-in'); io2.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  arrive.forEach((el) => io2.observe(el));
  let lastY = scrollY, lag = 0;
  const lagLoop = () => {
    const dy = scrollY - lastY; lastY = scrollY;
    lag += (Math.max(-40, Math.min(40, dy * -1.6)) - lag) * 0.14;
    if (Math.abs(lag) > 0.05 || dy) for (const el of arrive) el.style.setProperty('--lag', `${lag.toFixed(2)}px`);
    requestAnimationFrame(lagLoop);
  };
  requestAnimationFrame(lagLoop);

  // ---- The diagrams draw as their chapter crosses the screen -------------------------------------------------------
  const figs = $$('.chapter-fig');
  $$('.diagram .line').forEach((p) => p.setAttribute('pathLength', '1'));
  document.documentElement.classList.add('is-drawn');
  const draw = () => { for (const f of figs) { const r = f.getBoundingClientRect(); f.style.setProperty('--draw', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75))).toFixed(3)); } };
  addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true }); draw();

  // ---- Scrubbed counters, velocity skew, scroll-linked words (wheel-driven, they reverse with the wheel) ------------
  const counters = $$('.tile-n').map((el) => { const m = el.textContent.match(/^(\d+(?:\.\d+)?)(.*)$/); return m ? { el, to: +m[1], dec: (m[1].split('.')[1] || '').length, tail: m[2], final: el.textContent } : null; }).filter(Boolean);
  const words = $$('.tile-l').map((el) => { const t = el.textContent.trim().split(/\s+/); el.replaceChildren(...t.flatMap((w, i) => { const s2 = document.createElement('span'); s2.textContent = w; return i ? [document.createTextNode(' '), s2] : [s2]; })); return $$('span', el); });
  const heads = $$('h2, .tile-n');
  let sy = scrollY, vel = 0;
  const scrub = () => {
    const dy = scrollY - sy; sy = scrollY;
    vel += (Math.max(-30, Math.min(30, dy)) - vel) * 0.12;
    const sk = (vel * -0.12).toFixed(2);
    for (const h of heads) h.style.setProperty('--skew', `${sk}deg`);
    for (const c of counters) { const r = c.el.getBoundingClientRect(); const k = Math.min(1, Math.max(0, (innerHeight * 0.95 - r.top) / (innerHeight * 0.45))); c.el.classList.toggle('is-count', k < 1); c.el.dataset.n = (c.to * k).toFixed(c.dec) + c.tail; }
    words.forEach((ws) => { const r = ws[0].parentElement.getBoundingClientRect(); const k = Math.min(1, Math.max(0, (innerHeight * 0.92 - r.top) / (innerHeight * 0.4))); ws.forEach((w, i) => w.style.setProperty('--w', Math.min(1, Math.max(0, k * ws.length - i)).toFixed(2))); });
    requestAnimationFrame(scrub);
  };
  requestAnimationFrame(scrub);
}
if (!reduce) {
  // The same mat under a slow lamp: our own generated loop, a still until it can play.
  const v = $('.mat-loop');
  if (v) {
    v.src = '/video/mat-loop.mp4';
    new IntersectionObserver((e) => { e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  }
}
