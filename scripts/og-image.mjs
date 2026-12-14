// Renders the link-preview card (LinkedIn, Slack, X) to public/og.png.
//   npm run og:image
// 1200x627 is LinkedIn's 1.91:1. The PNG is committed, so the static export
// serves it without a browser in the build. Re-run it when the name, role or
// theme colours change. Needs network once, for the Geist font.
import { join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = new URL('../', import.meta.url).pathname;
const FILE = join(ROOT, 'public', 'og.png');
const W = 1200;
const H = 627;

// Colours from src/app/globals.css (dark theme).
const html = `<!doctype html>
<html><head>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@600&display=block" rel="stylesheet">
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
  .card { position: absolute; inset: 0; padding: 0 120px; display: flex; flex-direction: column; justify-content: center; }
  .badge {
    width: 52px; height: 52px; border-radius: 12px; display: grid; place-items: center;
    border: 1.5px solid rgb(255 255 255 / 0.13); background: #14151a;
    font-family: 'Geist Mono', monospace; font-weight: 600; font-size: 19px; color: #ecedf0;
    margin-bottom: 44px;
  }
  h1 { font-weight: 600; font-size: 80px; line-height: 1.05; letter-spacing: -0.035em; color: #ecedf0; }
  .role { margin-top: 18px; font-weight: 500; font-size: 42px; letter-spacing: -0.02em; color: #8689e9; }
  .stack { margin-top: 34px; font-weight: 400; font-size: 27px; letter-spacing: -0.005em; color: #9b9da6; }
  .stack + .stack { margin-top: 10px; }
  .stack span { color: #63656e; padding: 0 10px; }
</style></head>
<body>
  <div class="dots"></div>
  <div class="card">
    <div class="badge">DK</div>
    <h1>Dzmitry Kandratsenka</h1>
    <div class="role">Principal Product Engineer</div>
    <div class="stack">React<span>·</span>TypeScript<span>·</span>Node.js</div>
    <div class="stack">ex-Microsoft<span>·</span>ex-Reddit</div>
  </div>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const loaded = await page.evaluate(() => document.fonts.check("600 80px 'Geist'"));
if (!loaded) {
  console.error('Geist did not load; refusing to write a card in a fallback font.');
  process.exit(1);
}
await page.screenshot({ path: FILE, type: 'png' });
await browser.close();
console.log(`Wrote ${FILE} (${W}x${H})`);
