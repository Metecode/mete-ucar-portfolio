// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Fontlar build sirasinda indirilip siteyle birlikte servis edilir (self-host):
// Google'a 3. taraf istek yok, render'i bloklayan harici CSS yok. Fallback
// fontlarin metrikleri otomatik eslenir, boylece font yuklenirken CLS olusmaz.
// latin-ext: Turkce karakterler (ş, ğ, ı, İ ...) icin sart.
/** @type {[string, ...string[]]} */
const subsets = ['latin', 'latin-ext'];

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
      provider: fontProviders.google(),
      name: 'Instrument Sans',
      cssVariable: '--font-instrument-sans',
      // Baslik ve govde tek ailede (Inter cikarildi: bir dosya eksik, daha az
      // "jenerik" bir govde). Degisken font: wght 400-600 + wdth (dar -> normal);
      // dar genislik hero'daki dev baslik icin (font-stretch ile secilir).
      weights: ['400 600'],
      stretch: '75% 100%',
      styles: ['normal'],
      subsets,
      fallbacks: ['sans-serif'],
      options: {
        experimental: { variableAxis: { wdth: [['75', '100']] } },
      },
    },
    {
      // Yalnizca italik vurgu ("guvenilir") ve makale basliklari
      provider: fontProviders.google(),
      name: 'Instrument Serif',
      cssVariable: '--font-instrument-serif',
      weights: [400],
      styles: ['italic'],
      subsets,
      fallbacks: ['serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets,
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
