// Renders the LinkedIn cover banner to public/linkedin-banner.png.
//   node scripts/linkedin-banner.mjs
// 1584x396 is LinkedIn's cover size. The profile photo covers the bottom-left,
// so every word sits right of x=560. The page does not link the file; upload it
// to LinkedIn by hand. Uses Verdana, which ships with macOS.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const OUT = join(new URL('../', import.meta.url).pathname, 'public', 'linkedin-banner.png');
const W = 1584;
const H = 396;

// Faint network on the left panel: points joined by thin lines.
const pts = [
  [60, 40], [150, 120], [140, 245], [70, 330], [300, 70], [250, 190], [380, 230], [330, 330],
  [470, 120], [500, 300], [20, 180], [420, 20],
];
const edges = [
  [0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [5, 6], [6, 7], [4, 8], [6, 8], [6, 9], [2, 5], [0, 10], [10, 2], [4, 11], [3, 7],
];
const svg = `<svg width="560" height="${H}" xmlns="http://www.w3.org/2000/svg">
  ${edges.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#8b8cf0" stroke-opacity="0.16" stroke-width="1"/>`).join('')}
  ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2.2 : 3.2}" fill="#9a9bff" fill-opacity="${i % 3 ? 0.45 : 0.75}"/>`).join('')}
</svg>`;

const html = `<!doctype html>
<html><head><style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #141a2b; }
  body { position: relative; font-family: Verdana, sans-serif; -webkit-font-smoothing: antialiased; color: #eef0f6; }
  .panel {
    position: absolute; left: 0; top: 0; width: 470px; height: 100%;
    background: linear-gradient(160deg, #1c2338 0%, #1a2036 55%, #272a5c 100%);
  }
  .panel::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(35deg, rgb(110 98 230 / 0.35) 0%, transparent 45%);
    clip-path: polygon(0 45%, 55% 100%, 0 100%);
  }
  .net { position: absolute; left: 0; top: 0; }
  .text { position: absolute; left: 580px; top: 0; height: 100%; display: flex; flex-direction: column; justify-content: center; }
  .name { font-size: 17px; font-weight: 700; letter-spacing: 0.08em; color: #aab0c4; }
  h1 { margin-top: 12px; font-size: 58px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; white-space: nowrap; }
  .sub { margin-top: 12px; font-size: 25px; color: #d4d8e4; letter-spacing: 0.005em; }
  .bar { margin-top: 22px; width: 56px; height: 5px; border-radius: 3px; background: #7c6cf0; }
  .chips { margin-top: 22px; display: flex; gap: 10px; }
  .chips span {
    font-size: 17px; color: #c9cee0; padding: 6px 12px; border-radius: 7px;
    border: 1.5px solid rgb(255 255 255 / 0.16); background: rgb(255 255 255 / 0.03);
  }
  .meta { margin-top: 24px; font-size: 19px; font-weight: 700; color: #c9cee0; letter-spacing: 0.02em; }
  .meta i { font-style: normal; color: #7c6cf0; padding: 0 14px; }
</style></head>
<body>
  <div class="panel"></div>
  <div class="net">${svg}</div>
  <div class="text">
    <div class="name">DZMITRY KANDRATSENKA</div>
    <h1>Principal Software Engineer</h1>
    <div class="sub">Building scalable products &amp; engineering systems.</div>
    <div class="bar"></div>
    <div class="chips"><span>Frontend</span><span>Full-stack</span><span>Architecture</span><span>AI-assisted development</span></div>
    <div class="meta">12+ years experience<i>·</i>ex-Microsoft<i>·</i>ex-Reddit</div>
  </div>
</body></html>`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const box = await page.evaluate(() => {
  const r = document.createRange();
  r.selectNodeContents(document.querySelector('h1'));
  const t = document.querySelector('.text').getBoundingClientRect();
  return { h1Right: r.getBoundingClientRect().right, top: t.top, bottom: t.bottom };
});
// LinkedIn's edit pencil sits near the top-right corner; keep the title clear of it.
if (box.h1Right > W - 110) {
  console.error(`Title runs to x=${box.h1Right}, into the top-right corner`);
  process.exit(1);
}
await writeFile(OUT, await page.screenshot({ type: 'png' }));
await browser.close();
console.log(`Wrote ${OUT} (${W}x${H}); title ends at x=${Math.round(box.h1Right)}`);
