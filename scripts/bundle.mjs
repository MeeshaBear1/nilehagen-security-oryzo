// bundle.mjs: builds the seal stage into js/stage/ with three.js split into chunks that load on demand, so the page
// keeps script-src 'self' with no import map. Run: node scripts/bundle.mjs
import { build } from 'esbuild';
import { readdirSync, unlinkSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'js', 'stage');
mkdirSync(out, { recursive: true });
const r = await build({
  entryPoints: { seal: join(root, 'src', 'seal', 'main.js') },
  outdir: out, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022',
  chunkNames: 'chunk-[hash]', legalComments: 'linked', metafile: true, logLevel: 'warning',
});
const made = new Set(Object.keys(r.metafile.outputs).map((f) => basename(f)));
for (const f of readdirSync(out)) if (!made.has(f)) unlinkSync(join(out, f)); // chunks from an earlier build
for (const [f, o] of Object.entries(r.metafile.outputs)) console.log(`${basename(f)}  ${(o.bytes / 1024).toFixed(1)} KB`);
