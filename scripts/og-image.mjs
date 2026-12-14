// Renders the link-preview card (LinkedIn, Slack, X) to public/og-<hash>.png.
//   npm run og:image
// 1200x627 is LinkedIn's 1.91:1. The PNG is committed, so the static export
// serves it without a browser in the build. Re-run it when the name, role or
// design changes. Uses Verdana, which ships with macOS.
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
const CHIPS = (process.env.OG_CHIPS ?? 'Frontend|Full-stack|Architecture|AI-assisted development').split('|');

// Same look as the LinkedIn cover (scripts/linkedin-banner.mjs): navy, faint
// network, purple diagonal, Verdana. LinkedIn shows the card about 530 px wide,
// so the text takes the full width and no line is under 30 px.
const pts = [
  [40, 50], [150, 140], [120, 300], [50, 450], [290, 60], [250, 230], [380, 330], [320, 520],
  [480, 160], [520, 470], [10, 250], [430, 20], [200, 600], [600, 600],
];
const edges = [
  [0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [5, 6], [6, 7], [4, 8], [6, 8], [6, 9], [2, 5], [0, 10],
  [10, 2], [4, 11], [3, 7], [3, 12], [7, 13], [9, 13],
];
const net = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  ${edges.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#8b8cf0" stroke-opacity="0.12" stroke-width="1.2"/>`).join('')}
  ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2.4 : 3.4}" fill="#9a9bff" fill-opacity="${i % 3 ? 0.3 : 0.5}"/>`).join('')}
</svg>`;

const html = `<!doctype html>
<html><head><style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #141a2b; }
  body { position: relative; font-family: Verdana, sans-serif; -webkit-font-smoothing: antialiased; color: #eef0f6; }
  .glow {
    position: absolute; inset: 0;
    background: linear-gradient(35deg, rgb(110 98 230 / 0.4) 0%, transparent 30%);
    clip-path: polygon(0 72%, 24% 100%, 0 100%);
  }
  .net { position: absolute; inset: 0; }
  .text { position: absolute; inset: 0; padding: 0 60px; display: flex; flex-direction: column; justify-content: center; }
  .name { font-size: 26px; font-weight: 700; letter-spacing: 0.08em; color: #aab0c4; }
  h1 { margin-top: 14px; font-size: 72px; font-weight: 700; letter-spacing: -0.015em; line-height: 1.1; white-space: nowrap; }
  .sub { margin-top: 14px; max-width: 1000px; font-size: 36px; line-height: 1.3; color: #d4d8e4; letter-spacing: -0.01em; text-wrap: balance; }
  .bar { margin-top: 30px; width: 84px; height: 7px; border-radius: 4px; background: #7c6cf0; }
  .chips { margin-top: 30px; display: flex; gap: 14px; }
  .chips span {
    font-size: 30px; color: #c9cee0; padding: 8px 18px; border-radius: 10px; white-space: nowrap;
    border: 2px solid rgb(255 255 255 / 0.18); background: rgb(255 255 255 / 0.04);
  }
  .meta { margin-top: 32px; font-size: 36px; font-weight: 700; color: #c9cee0; white-space: nowrap; letter-spacing: -0.01em; }
  .meta i { font-style: normal; color: #7c6cf0; padding: 0 12px; }
</style></head>
<body>
  <div class="glow"></div>
  <div class="net">${net}</div>
  <div class="text">
    <div class="name">DZMITRY KANDRATSENKA</div>
    <h1>Principal Product Engineer</h1>
    <div class="sub">I design AI agent systems that build and ship production software.</div>
    <div class="bar"></div>
    <div class="chips">${CHIPS.map((c) => `<span>${c}</span>`).join('')}</div>
    <div class="meta">12+ years experience<i>·</i>ex-Microsoft<i>·</i>ex-Reddit</div>
  </div>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
if (!(await page.evaluate(() => document.fonts.check("700 72px Verdana")))) {
  console.error('Verdana is missing (it ships with macOS); refusing to write a card in a fallback font.');
  process.exit(1);
}
// Read at ~530 px wide in LinkedIn's Featured card, so lines are big; none may overflow.
const overflow = await page.evaluate((w) =>
  [...document.querySelectorAll('.name, h1, .sub, .chips, .meta')]
    .map((el) => {
      const r = document.createRange();
      r.selectNodeContents(el.matches('.chips') ? el.lastElementChild : el);
      return { t: el.textContent, right: Math.ceil(r.getBoundingClientRect().right) };
    })
    .filter((l) => l.right > w - 64), W);
if (overflow.length) {
  console.error('Lines run past the right margin:', overflow);
  process.exit(1);
}
if (process.env.OG_DRY) {
  await page.screenshot({ path: process.env.OG_DRY });
  console.log('dry run:', process.env.OG_DRY);
  process.exit(0);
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
