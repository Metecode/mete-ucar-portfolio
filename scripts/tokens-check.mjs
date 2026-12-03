// Design system denetimi (CI'da kosar):
//   1. Kontrast: tokens.css'teki her metin/zemin ve UI/zemin cifti, iki temada
//      WCAG AA esigini geciyor mu (metin >= 4.5:1, UI siniri/odak >= 3:1).
//   2. theme.ts'teki theme-color degerleri --paper ile ayni mi.
//   3. Bilesenlerde ham renk (hex/rgb/hsl), ham sure (ms/s), ham easing
//      (cubic-bezier) ya da ham yazi boyutu (font-size: px/rem/clamp...) var mi.
//      Hepsi tokens.css'ten gelmeli; yazi boyutu yalnizca var(--step-*) olabilir.
//      Bilincli bir istisna ayni satira "tokens-allow" yorumuyla isaretlenir.
//
//   npm run tokens            denetle (hata varsa exit 1)
//   npm run tokens -- --write kontrast tablosunu docs/design-system.md'ye yaz
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const tokensPath = join(root, 'src/styles/tokens.css');
const docPath = join(root, 'docs/design-system.md');
const tokensCss = await readFile(tokensPath, 'utf8');
const errors = [];

// ---------- 1. token degerleri ----------
function block(selectorRe) {
  const m = tokensCss.match(selectorRe);
  if (!m) throw new Error(`tokens.css: blok bulunamadi ${selectorRe}`);
  const vars = {};
  for (const [, name, value] of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[name] = value.trim();
  return vars;
}
const themes = {
  dark: block(/:root,\s*\[data-theme="dark"\]\s*\{([^}]*)\}/),
  light: block(/\[data-theme="light"\]\s*\{([^}]*)\}/),
};

function luminance(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// [on, zeminler, esik, rol]
const PAIRS = [
  ['--ink', ['--paper', '--paper-raised', '--paper-sunken'], 4.5, 'Govde, baslik'],
  ['--ink-2', ['--paper', '--paper-raised', '--paper-sunken'], 4.5, 'Aciklama'],
  ['--ink-3', ['--paper', '--paper-raised', '--paper-sunken'], 4.5, 'Meta, etiket'],
  ['--accent', ['--paper', '--paper-raised'], 4.5, 'Link, numara'],
  ['--ok', ['--paper', '--paper-raised'], 4.5, 'Basari mesaji'],
  ['--error', ['--paper', '--paper-raised'], 4.5, 'Hata mesaji'],
  ['--accent-on', ['--accent', '--accent-hover'], 4.5, 'Accent zemin uzerinde metin'],
  ['--paper', ['--ink', '--accent'], 4.5, 'Primary buton metni (normal / hover)'],
  ['--rule-control', ['--paper', '--paper-raised'], 3, 'Form kontrolu siniri (UI)'],
  ['--accent', ['--paper', '--paper-raised'], 3, 'Odak halkasi (UI)'],
];

const rows = [];
for (const [fg, bgs, min, role] of PAIRS) {
  for (const bg of bgs) {
    const row = { fg, bg, min, role, ratios: {} };
    for (const [theme, vars] of Object.entries(themes)) {
      const a = vars[fg], b = vars[bg];
      if (!/^#[0-9a-f]{3,6}$/i.test(a ?? '') || !/^#[0-9a-f]{3,6}$/i.test(b ?? '')) {
        errors.push(`kontrast: ${theme} temada ${fg} / ${bg} hex degil ya da tanimsiz`);
        continue;
      }
      const ratio = contrast(a, b);
      row.ratios[theme] = ratio;
      if (ratio < min) errors.push(`kontrast: ${theme} ${fg} on ${bg} = ${ratio.toFixed(2)}:1 < ${min}:1 (${role})`);
    }
    rows.push(row);
  }
}

// ---------- 2. theme.ts <-> --paper ----------
const themeTs = await readFile(join(root, 'src/lib/theme.ts'), 'utf8');
for (const [theme, vars] of Object.entries(themes)) {
  const m = themeTs.match(new RegExp(`${theme}:\\s*'(#[0-9a-fA-F]{3,6})'`));
  if (!m) errors.push(`theme.ts: ${theme} rengi bulunamadi`);
  else if (m[1].toLowerCase() !== vars['--paper'].toLowerCase())
    errors.push(`theme.ts: ${theme} = ${m[1]}, ama tokens.css --paper = ${vars['--paper']}`);
}

// ---------- 3. ham deger taramasi ----------
async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.(astro|css)$/.test(e.name) && p !== tokensPath) out.push(p);
  }
  return out;
}
const RAW = [
  { re: /#[0-9a-fA-F]{3,8}\b/g, what: 'ham renk' },
  { re: /\b(?:rgba?|hsla?)\(/g, what: 'ham renk' },
  { re: /cubic-bezier\(/g, what: 'ham easing' },
  // 0s / 0ms serbest (gecikme yok demek); diger tum sureler token'dan
  { re: /(?<![\w.#-])(?!0+(?:\.0+)?m?s\b)\d*\.?\d+m?s\b/g, what: 'ham sure' },
  // yazi boyutu yalnizca olcekten: font-size:var(--step-*) ya da inherit
  { re: /font-size\s*:\s*(?!var\(--step-|inherit\b)[^;}"]+/g, what: 'ham yazi boyutu' },
  // font kisayolu boyutu da tasir; yalnizca "font:inherit" serbest
  { re: /(?<![\w-])font\s*:\s*(?!inherit\b)[^;}"]+/g, what: 'ham yazi boyutu (font kisayolu)' },
];
// .astro'da yalnizca stil baglamlari taranir (<style>, style="..."), cunku
// href="#abc" gibi capa linkleri hex'e benzeyebilir. CSS dosyalari tamamen taranir.
function styleRegions(src, isCss) {
  if (isCss) return [{ start: 0, text: src }];
  const regions = [];
  for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))
    regions.push({ start: m.index + m[0].indexOf(m[1]), text: m[1] });
  for (const m of src.matchAll(/\sstyle="([^"]*)"/g))
    regions.push({ start: m.index + m[0].indexOf(m[1]), text: m[1] });
  return regions;
}
for (const file of await walk(join(root, 'src'))) {
  const src = await readFile(file, 'utf8');
  const lines = src.split('\n');
  for (const { start, text } of styleRegions(src, file.endsWith('.css'))) {
    // yorumlari bosluga cevir (konumlar korunur)
    const code = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    for (const { re, what } of RAW) {
      for (const m of code.matchAll(re)) {
        const line = src.slice(0, start + m.index).split('\n').length;
        if (lines[line - 1].includes('tokens-allow')) continue;
        errors.push(`${relative(root, file)}:${line}  ${what}: ${m[0]}`);
      }
    }
  }
}

// ---------- rapor ----------
const table = [
  '| On plan | Zemin | Rol | Esik | Koyu | Acik |',
  '| --- | --- | --- | --- | --- | --- |',
  ...rows.map((r) => {
    const cell = (t) => {
      const v = r.ratios[t];
      return v === undefined ? '—' : `${v.toFixed(2)}:1 ${v >= r.min ? '✓' : '✗'}`;
    };
    return `| \`${r.fg}\` | \`${r.bg}\` | ${r.role} | ${r.min}:1 | ${cell('dark')} | ${cell('light')} |`;
  }),
].join('\n');

if (process.argv.includes('--write')) {
  const doc = await readFile(docPath, 'utf8');
  const START = '<!-- contrast:start -->', END = '<!-- contrast:end -->';
  const i = doc.indexOf(START), j = doc.indexOf(END);
  if (i < 0 || j < 0) throw new Error('docs/design-system.md: contrast isaretcileri yok');
  await writeFile(docPath, doc.slice(0, i + START.length) + '\n' + table + '\n' + doc.slice(j));
  console.log('docs/design-system.md kontrast tablosu guncellendi');
}

console.log(table);
if (errors.length) {
  console.error(`\n${errors.length} sorun:\n` + errors.map((e) => '  ✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`\n✓ ${rows.length} kontrast cifti iki temada AA; theme-color eslesiyor; bilesenlerde ham renk/sure/easing/yazi boyutu yok.`);
