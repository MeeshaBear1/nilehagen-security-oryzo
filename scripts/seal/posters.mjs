// posters.mjs: the stills a reader sees without WebGL or with reduced motion, taken from the running scene so the
// poster is the first frame of the film. Needs the preview served (build/stage) and the laptop's GPU.
//   node scripts/seal/posters.mjs [base url, default http://localhost:4393/]
// Writes img/seal-1440.webp, img/seal-2880.webp, img/seal-phone.webp, img/seal-chain-1440.webp, img/seal-chain-2880.webp.
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/nileh/github/slipway-marketplace/node_modules/.pnpm/playwright@1.64.1/node_modules/playwright');
const sharp = require('sharp');
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const base = process.argv[2] ?? 'http://localhost:4393/';
const hide = '.stage-frame > :not(canvas), .stage-hero, .dock, .masthead, .stage-beats, .skip { visibility: hidden !important; }';

async function shoot(browser, w, h, dpr, p) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await page.goto(base);
  await page.addStyleTag({ content: hide });
  await page.waitForFunction(() => window.__fathom?.stage?.seal?.state === 'live', null, { timeout: 60000 });
  // The poster is the scene in full sun: the window light's clock stands at 0 (src/seal/scene.js, CLOUD).
  await page.evaluate(() => { window.__fathom.hold = 0; });
  await page.evaluate((p) => {
    const r = document.querySelector('[data-stage="seal"]');
    window.__lenis?.stop?.();
    window.scrollTo(0, r.getBoundingClientRect().top + scrollY + p * (r.offsetHeight - innerHeight));
  }, p);
  if (p > 0.12) await page.waitForFunction(() => window.__fathom.stage.seal.loaded >= 2, null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.evaluate(() => window.__fathom.redraw());
  await page.waitForTimeout(200);
  const png = await page.screenshot();
  await page.close();
  return png;
}

const browser = await chromium.launch({ args: ['--use-angle=default', '--ignore-gpu-blocklist', '--force-high-performance-gpu'] });
const out = (f) => join(root, 'img', f);
const first = await shoot(browser, 1440, 900, 2, 0);
await sharp(first).webp({ quality: 82 }).toFile(out('seal-2880.webp'));
await sharp(first).resize(1440).webp({ quality: 82 }).toFile(out('seal-1440.webp'));
await sharp(await shoot(browser, 390, 844, 3, 0)).webp({ quality: 80 }).toFile(out('seal-phone.webp'));
// 0.77: from round 27 the tamper has settled (0.76), the chain has not begun to go dark (0.785) and the console sheet is below the frame (0.8).
const chain = await shoot(browser, 1440, 900, 2, 0.77);
await sharp(chain).webp({ quality: 82 }).toFile(out('seal-chain-2880.webp'));
await sharp(chain).resize(1440).webp({ quality: 82 }).toFile(out('seal-chain-1440.webp'));
await browser.close();
console.log('posters written');
