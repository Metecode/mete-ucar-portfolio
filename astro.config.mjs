// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Fontlar repoda (src/assets/fonts/, OFL): build hicbir aga bagli degil. Google
// Fonts'a erisilemedigi bir build'de de @font-face uretilir; site sessizce yedek
// fontlarla yayina cikmaz. Dosyalar Google Fonts'un latin + latin-ext
// altkumeleridir (Turkce: ı latin'de; ş, ğ, İ latin-ext'te), unicode-range ile
// yalnizca sayfada gecen karakterler icin indirilir. Fallback metrikleri Astro
// otomatik esler (CLS yok).
const LATIN = ['U+0000-00FF', 'U+0131', 'U+0152-0153', 'U+02BB-02BC', 'U+02C6', 'U+02DA', 'U+02DC',
  'U+0304', 'U+0308', 'U+0329', 'U+2000-206F', 'U+20AC', 'U+2122', 'U+2191', 'U+2193', 'U+2212',
  'U+2215', 'U+FEFF', 'U+FFFD'];
const LATIN_EXT = ['U+0100-02BA', 'U+02BD-02C5', 'U+02C7-02CC', 'U+02CE-02D7', 'U+02DD-02FF', 'U+0304',
  'U+0308', 'U+0329', 'U+1D00-1DBF', 'U+1E00-1E9F', 'U+1EF2-1EFF', 'U+2020', 'U+20A0-20AB',
  'U+20AD-20C4', 'U+2113', 'U+2C60-2C7F', 'U+A720-A7FF'];

const SUBSETS = /** @type {const} */ ([['latin', LATIN], ['latin-ext', LATIN_EXT]]);

/**
 * @typedef {{ file: string, weight: string | number, style: 'normal' | 'italic', stretch?: string }} SubsetFamilyOptions
 *   file: src/assets/fonts altindaki dosya oneki; "-latin.woff2" / "-latin-ext.woff2" eklenir.
 */

/**
 * fontProviders.local() dosyalara altkume bilgisi yazmaz; o zaman
 * <Font preload={[{ subset: 'latin' }]}> hicbir dosyayla eslesmez. Bu sarmalayici
 * local()'i aynen kullanir, yalnizca her dosyaya altkumesini isler.
 * Astro saglayicilari ada gore tekillestirir: aileye ozgu her sey `options`tan gelir.
 * @returns {import('astro').FontProvider<SubsetFamilyOptions>}
 */
function localSubsets() {
  const inner = fontProviders.local();
  return {
    name: 'local-subsets',
    init: (ctx) => inner.init?.(ctx),
    async resolveFont(opts) {
      const { file, ...face } = /** @type {SubsetFamilyOptions} */ (opts.options);
      const variants = SUBSETS.map(([subset, unicodeRange]) => ({
        ...face, unicodeRange: [...unicodeRange], src: [`./src/assets/fonts/${file}-${subset}.woff2`],
      }));
      const res = await inner.resolveFont({ ...opts, options: /** @type {any} */ ({ variants }) });
      return res && {
        fonts: res.fonts.map((f, i) => ({ ...f, meta: { ...f.meta, subset: SUBSETS[i][0] } })),
      };
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://meteucar.com',
  // TR varsayilan dil ve kokte kalir (meteucar.com), EN /en altina gider.
  // prefixDefaultLocale:false -> mevcut Turkce URL'ler degismez, eski linkler kirilmaz.
  i18n: {
    defaultLocale: 'tr',
    locales: ['tr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  fonts: [
    {
      // Baslik + govde tek aile. Degisken: wght + wdth (dar genislik hero
      // basligi icin, font-stretch ile secilir).
      provider: localSubsets(),
      options: { file: 'instrument-sans/instrument-sans', weight: '400 600', style: 'normal', stretch: '75% 100%' },
      name: 'Instrument Sans',
      cssVariable: '--font-instrument-sans',
      fallbacks: ['sans-serif'],
    },
    {
      // Yalnizca italik vurgu (.emph) ve makale basliklari
      provider: localSubsets(),
      options: { file: 'instrument-serif/instrument-serif-italic', weight: 400, style: 'italic' },
      name: 'Instrument Serif',
      cssVariable: '--font-instrument-serif',
      fallbacks: ['serif'],
    },
    {
      // Degisken (wght); 400 ve 500 ayni dosyadan
      provider: localSubsets(),
      options: { file: 'jetbrains-mono/jetbrains-mono', weight: '400 500', style: 'normal' },
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      fallbacks: ['monospace'],
    },
  ],
  integrations: [
    sitemap({
      // 404 sayfasi indekslenmez
      filter: (page) => !page.includes('/404'),
      // TR <-> EN sayfalari sitemap'te xhtml:link alternates ile birbirine baglanir
      i18n: {
        defaultLocale: 'tr',
        locales: { tr: 'tr-TR', en: 'en-US' },
      },
    }),
  ],
});
