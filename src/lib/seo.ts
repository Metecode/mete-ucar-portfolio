// Paylasim onizlemesi (Open Graph / Twitter) ve yapisal veri (JSON-LD) uretimi.
// Kimlik bilgileri tek yerde: sosyal linkler degisirse yalnizca burasi guncellenir.
import { t, type Lang } from '../i18n/ui';

export const SITE_NAME = 'Mete Uçar';

export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/in/meteucar/',
  github: 'https://github.com/Metecode',
  medium: 'https://medium.com/@i.meteucar',
} as const;

/** og:locale bicimi (dil_ULKE). */
export const OG_LOCALE: Record<Lang, string> = {
  tr: 'tr_TR',
  en: 'en_US',
};

/** Dile gore tasarlanmis 1200x630 paylasim gorseli (public/ altinda). */
export function ogImagePath(lang: Lang): string {
  return `/og-${lang}.png`;
}

/**
 * Person + WebSite grafigi. Ayni @id'ler iki dilde de kullanilir; arama motoru
 * TR ve EN sayfalarini ayni kisiye ve ayni siteye baglar.
 */
export function buildJsonLd(lang: Lang, site: URL, pageUrl: string): string {
  const root = new URL('/', site).href;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${root}#person`,
        name: SITE_NAME,
        jobTitle: t('hero.byline.role', lang),
        url: root,
        image: new URL(ogImagePath(lang), site).href,
        sameAs: Object.values(SOCIAL),
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Sakarya Üniversitesi',
        },
        knowsLanguage: ['tr', 'en'],
      },
      {
        '@type': 'WebSite',
        '@id': `${root}#website`,
        name: SITE_NAME,
        url: root,
        inLanguage: ['tr', 'en'],
        author: { '@id': `${root}#person` },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: t('meta.title', lang),
        inLanguage: lang,
        isPartOf: { '@id': `${root}#website` },
        about: { '@id': `${root}#person` },
      },
    ],
  };
  // </script> kacisi: JSON icinde "<" gecerse script etiketi erken kapanmasin
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
