// Renders the link-preview card (LinkedIn, Slack, X) to public/og-<hash>.png.
//   npm run og:image
// 1200x627 is LinkedIn's 1.91:1. The PNG is committed, so the static export
// serves it without a browser in the build. Re-run it when the name, role or
// theme colours change. Needs network once, for the Geist font.
// The name carries a hash of the image: LinkedIn caches previews by image URL,
// so a changed card must get a new URL. The script removes the old file and
// points src/app/share.ts at the new one.
import { createHash } from 'node:crypto';
import { readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = new URL('../', import.meta.url).pathname;
const PUBLIC = join(ROOT, 'public');
const SHARE = join(ROOT, 'src', 'app', 'share.ts');
const W = 1200;
const H = 627;

// Colours from src/app/globals.css (dark theme).
const html = `<!doctype html>
<html><head>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; background: #0b0c0f; overflow: hidden; }
  body { position: relative; font-family: 'Geist', sans-serif; -webkit-font-smoothing: antialiased; }
  .dots {
    position: absolute; inset: 0;
    background-image: radial-gradient(rgb(255 255 255 / 0.07) 1.2px, transparent 1.2px);
    background-size: 28px 28px; background-position: 14px 14px;
    -webkit-mask-image: radial-gradient(ellipse 75% 85% at 85% 30%, #000 20%, transparent 75%);
  }
  .card { position: absolute; inset: 0; padding: 0 64px; display: flex; flex-direction: column; justify-content: center; }
  h1 { font-weight: 600; font-size: 108px; line-height: 1.02; letter-spacing: -0.04em; color: #ecedf0; white-space: nowrap; }
  .role { margin-top: 22px; font-weight: 500; font-size: 68px; line-height: 1.1; letter-spacing: -0.025em; color: #8689e9; white-space: nowrap; }
  .ex { margin-top: 6px; font-weight: 500; font-size: 54px; line-height: 1.15; letter-spacing: -0.02em; color: #8689e9; white-space: nowrap; }
  .ex span, .stack span { padding: 0 12px; }
  .ex span { color: #5f62b8; }
  .stack { margin-top: 40px; font-weight: 400; font-size: 42px; letter-spacing: -0.01em; color: #a3a5ae; white-space: nowrap; }
  .stack span { color: #6b6d76; }
</style></head>
<body>
  <div class="dots"></div>
  <div class="card">
    <h1>Dzmitry Kandratsenka</h1>
    <div class="role">Principal Product Engineer</div>
    <div class="ex">ex-Microsoft<span>·</span>ex-Reddit</div>
    <div class="stack">React<span>·</span>TypeScript<span>·</span>Node.js</div>
  </div>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const loaded = await page.evaluate(() => document.fonts.check("600 108px 'Geist'"));
if (!loaded) {
  console.error('Geist did not load; refusing to write a card in a fallback font.');
  process.exit(1);
}
// Read at ~530 px wide in LinkedIn's Featured card, so lines are big; none may overflow.
const overflow = await page.evaluate((w) =>
  [...document.querySelectorAll('h1, .role, .ex, .stack')]
    .map((el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      return { t: el.textContent, right: Math.ceil(r.getBoundingClientRect().right) };
    })
    .filter((l) => l.right > w - 64), W);
if (overflow.length) {
  console.error('Lines run past the right margin:', overflow);
  process.exit(1);
}
const png = await page.screenshot({ type: 'png' });
await browser.close();
const name = `og-${createHash('sha256').update(png).digest('hex').slice(0, 8)}.png`;
for (const f of await readdir(PUBLIC)) {
  if (/^og(-[0-9a-f]{8})?\.png$/.test(f) && f !== name) await unlink(join(PUBLIC, f));
}
await writeFile(join(PUBLIC, name), png);
const share = await readFile(SHARE, 'utf8');
const next = share.replace(/url: '\/og(-[0-9a-f]{8})?\.png'/, `url: '/${name}'`);
if (!next.includes(`/${name}'`)) {
  console.error(`Could not point ${SHARE} at /${name}; update shareImage.url by hand.`);
  process.exit(1);
}
await writeFile(SHARE, next);
console.log(`Wrote public/${name} (${W}x${H}) and pointed shareImage at it`);
