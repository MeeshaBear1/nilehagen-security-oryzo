// build-pages.mjs: writes /terms/, /privacy/ and 404.html from build/COPY.md (the shared deck), so the words on these
// pages are the deck's words and the term list cannot drift from the deck. Run: node scripts/build-pages.mjs <copy.md>
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const copy = (await readFile(process.argv[2], 'utf8')).split(String.fromCharCode(13)).join('');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const smart = (s) => s.replace(/(\w)'(\w)/g, '$1\u2019$2');
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const parts = copy.split(/^## /m).slice(1);
const section = (name) => { const p = parts.find((x) => x.startsWith(name)); if (!p) throw new Error(`section ${name} missing`); return p.slice(p.indexOf(String.fromCharCode(10)) + 1); };
const bullet = (body, key) => { const m = body.match(new RegExp(`^- ${key}: (.*)$`, 'm')); if (!m) throw new Error(`${key} missing`); return m[1].trim(); };
const bullets = (body, key) => [...body.matchAll(new RegExp(`^- ${key}: (.*)$`, 'gm'))].map((m) => m[1].trim());

const terms = section('terms');
const lede = bullet(terms, 'lede');
const defs = [...terms.matchAll(/^([^\n:-][^\n]*)\n: (.*)$/gm)].map((m) => [m[1].trim(), m[2].trim()]);
if (defs.length !== 19) throw new Error(`expected 19 terms, read ${defs.length}`);
const chrome = section('chrome and routes');
const priv = section('privacy');

const head = (title, desc, path) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://nilehagen-security-oryzo.vercel.app${path}">
<meta name="theme-color" content="#00090c">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://nilehagen-security-oryzo.vercel.app/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://nilehagen-security-oryzo.vercel.app/og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/schibsted-grotesk-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script src="/js/terms.js" type="module" defer></script>
</head>`;
const back = bullet(chrome, 'terms route, back door');
const footer = `<footer class="footer doc-footer"><p>${esc(bullet(section('close'), 'footer'))}</p>
<p class="footer-links"><a href="https://github.com/MeeshaBear1">github.com/MeeshaBear1</a> · <a href="/terms/">The terms, defined</a> · <a href="/privacy/">Privacy</a></p>
<p>${esc(bullet(chrome, 'footer rights line'))}</p></footer>`;
const bar = `<header class="doc-bar"><a class="btn" href="/">${esc(back)}</a></header>`;
const page = (title, desc, path, body, cls) => `${head(title, desc, path)}
<body class="doc ${cls}">
<a class="skip" href="#main">${esc(bullet(chrome, 'skip link'))}</a>
${bar}
<main id="main">
${body}
</main>
${footer}
</body>
</html>
`;

const termsTitle = bullet(chrome, 'terms route, title');
const GROUP = { Controls: ['Agent', 'Policy', 'Allow, refuse, hold', 'Default deny', 'Grounding guard', 'Redaction', 'Human review', 'Tool call', 'Work order', 'Fail closed'], Records: ['Hash', 'Digital signature', 'Hash chain', 'Verify offline', 'Conformance vectors', 'Browser key'], Data: ['Row-level security', 'Dependency update', 'Preview'] };
const groupOf = (t) => Object.keys(GROUP).find((g) => GROUP[g].includes(t)) || 'Controls';
const termsBody = `<div class="doc-grid">
<nav class="doc-index" aria-label="${esc('The terms, defined')}"><ol>
${defs.map(([t]) => `<li><a href="#${slug(t)}">${esc(t)}</a></li>`).join('\n')}
</ol></nav>
<div class="doc-text">
<h1 id="the-terms-defined">The terms, defined</h1>
<p class="doc-date">${esc(bullet(chrome, 'terms route, date line'))}</p>
<p class="doc-lede">${esc(lede)}</p>
<div class="term-tabs" data-term-tabs role="group" aria-label="Filter the terms" hidden>${['All', 'Controls', 'Records', 'Data'].map((g) => `<button type="button" data-g="${g}" aria-pressed="${g === 'All'}">${g}</button>`).join('')}</div>
${defs.map(([t, d]) => `<section class="term" data-group="${groupOf(t)}"><h3 id="${slug(t)}">${esc(t)}</h3><p>${esc(smart(d))}</p></section>`).join('\n')}
</div>
</div>`;
await mkdir(join(root, 'terms'), { recursive: true });
await writeFile(join(root, 'terms', 'index.html'), page(termsTitle, lede, '/terms/', termsBody, 'doc-terms'));

const ps = bullets(priv, 'p');
const privBody = `<div class="doc-text doc-narrow">
<h1 id="privacy">${esc(bullet(priv, 'h1'))}</h1>
${ps.map((p) => `<p>${esc(smart(p))}</p>`).join('\n')}
</div>`;
await mkdir(join(root, 'privacy'), { recursive: true });
await writeFile(join(root, 'privacy', 'index.html'), page('Privacy · Nile Hagen', ps[0], '/privacy/', privBody, 'doc-privacy'));

const nf = `<div class="doc-text doc-narrow">
<h1 id="no-page-at-this-address">${esc(bullet(chrome, '404, h1'))}</h1>
<p>${esc(bullet(chrome, '404, p'))}</p>
<p><a class="btn btn-go" href="/">${esc(bullet(chrome, '404, door'))}</a></p>
</div>`;
await writeFile(join(root, '404.html'), page('No page at this address · Nile Hagen', bullet(chrome, '404, p'), '/404.html', nf, 'doc-404').replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"'));
console.log(`terms (${defs.length}), privacy (${ps.length} paragraphs), 404 written`);
