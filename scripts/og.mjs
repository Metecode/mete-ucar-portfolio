// Paylasim gorsellerini (public/og-tr.png, public/og-en.png, 1200x630) uretir.
//
// Metinler src/i18n/ui.ts sozlugunden, fontlar build ciktisindaki self-host
// dosyalardan gelir; bu yuzden once `npm run build` calismis olmali.
//   npm run og
//
// Not: bu gorseller Faz 0'in gecici surumu. Ledger kimligi (Faz 1) netlesince
// sablon (asagidaki template) yeniden tasarlanacak.
import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ui } from '../src/lib/i18n/ui.ts';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');

// Build ciktisindaki @font-face kurallarini al, /_astro/... yollarini dosya
// URL'ine cevir: sablon, sitenin kullandigi fontlarin aynisiyla render edilir.
const html = await readFile(join(dist, 'index.html'), 'utf8').catch(() => {
  throw new Error('dist/index.html yok. Once `npm run build` calistirin.');
});
const fontFaces = (html.match(/@font-face\{[^}]*\}/g) ?? [])
  .map((rule) => rule.replace(/url\("?(\/_astro\/[^)"]+)"?\)/g, (_, p) => `url(${pathToFileURL(join(dist, p)).href})`))
  .join('\n');
const family = (name) => {
  const m = html.match(new RegExp(`--font-${name}:([^;]+);`));
  if (!m) throw new Error(`--font-${name} build ciktisinda bulunamadi`);
  return m[1];
};

const template = (lang) => {
  const t = ui[lang];
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
${fontFaces}
:root{--display:${family('instrument-sans')};--mono:${family('jetbrains-mono')};}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;background:#0C0D0D;color:#ECEEEC;font-family:var(--display);
  display:flex;flex-direction:column;justify-content:space-between;padding:72px 80px;}
.top,.bottom{display:flex;justify-content:space-between;align-items:baseline;
  font-family:var(--mono);font-size:20px;color:#8C9290;letter-spacing:.02em}
.no{color:#9AA3D5}
h1{font-weight:500;font-size:76px;line-height:1.06;letter-spacing:-.025em;max-width:16ch}
.rule{height:1px;background:#383C3C;margin-bottom:28px}
.name{font-family:var(--display);font-size:28px;font-weight:500;color:#ECEEEC;letter-spacing:0}
</style></head><body>
<div class="top"><span><span class="no">01</span>&nbsp;&nbsp;meteucar.com${lang === 'en' ? '/en' : ''}</span><span>${lang.toUpperCase()}</span></div>
<h1>${t['hero.line1']} ${t['hero.line2']} ${t['hero.line3']}</h1>
<div><div class="rule"></div>
<div class="bottom"><span class="name">Mete Uçar</span><span>${t['hero.byline.role']} · İstanbul · Remote</span></div></div>
</body></html>`;
};

const tmp = await mkdtemp(join(tmpdir(), 'og-'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const lang of /** @type {const} */ (['tr', 'en'])) {
    const file = join(tmp, `og-${lang}.html`);
    await writeFile(file, template(lang));
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(root, 'public', `og-${lang}.png`) });
    console.log(`public/og-${lang}.png`);
  }
} finally {
  await browser.close();
  await rm(tmp, { recursive: true, force: true });
}
