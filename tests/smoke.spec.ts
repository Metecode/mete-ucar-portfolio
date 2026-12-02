// Faz 0 kabul kriterlerinin otomatik kontrolu: JS'siz gorunurluk, 3. taraf
// istek yoklugu, SEO etiketleri. Redesign boyunca regresyon agi olarak kalir.
import { test, expect } from '@playwright/test';

const PAGES = [
  { path: '/', lang: 'tr', ogLocale: 'tr_TR' },
  { path: '/en/', lang: 'en', ogLocale: 'en_US' },
] as const;

for (const { path, lang, ogLocale } of PAGES) {
  test.describe(`${path}`, () => {
    test('JS kapaliyken tum icerik gorunur (K1)', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);

      // html.js sinifi hic eklenmemeli; gizli baslangic durumlari uygulanmamali
      await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);

      const mustBeVisible = ['#hero h1', '#hakkimda', '#iletisim', '#projeler'];
      for (const selector of mustBeVisible) {
        const el = page.locator(selector).first();
        await expect(el).toBeVisible();
        await expect(el).toHaveCSS('opacity', '1');
      }
      // hero basliginin satirlari kaydirilmis (translateY) olmamali
      const spans = page.locator('#hero h1 .line span');
      for (const span of await spans.all()) {
        await expect(span).toHaveCSS('transform', 'none');
      }
      // reveal ogeleri (grid cocuklari dahil) gizli kalmamali
      for (const el of await page.locator('.reveal, .reveal-wipe').all()) {
        await expect(el).toHaveCSS('opacity', '1');
        await expect(el).not.toHaveCSS('clip-path', /inset\(0px 100%/);
      }
      await context.close();
    });

    test('ucuncu taraf kaynak istegi yok (fontlar self-host)', async ({ page, baseURL }) => {
      const origin = new URL(baseURL!).origin;
      const external: string[] = [];
      page.on('request', (req) => {
        const url = req.url();
        if (!url.startsWith(origin) && !url.startsWith('data:')) external.push(url);
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(external).toEqual([]);
      // fontlar gercekten yuklenmis olmali
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
      });
      expect(loaded.some((f) => f.startsWith('Instrument Sans'))).toBe(true);
    });

    test('SEO: canonical, hreflang, Open Graph, JSON-LD', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://meteucar.com${path}`);
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);

      const og = async (prop: string) =>
        page.locator(`meta[property="${prop}"]`).getAttribute('content');
      expect(await og('og:locale')).toBe(ogLocale);
      expect(await og('og:image')).toBe(`https://meteucar.com/og-${lang}.png`);
      expect(await og('og:url')).toBe(`https://meteucar.com${path}`);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

      const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
      const person = ld['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person');
      expect(person.name).toBe('Mete Uçar');
      expect(person.sameAs).toContain('https://github.com/Metecode');

      const img = await page.request.get(`/og-${lang}.png`);
      expect(img.status()).toBe(200);
      expect(img.headers()['content-type']).toContain('image/png');
    });

    test('footer yili build yilina esit (K8)', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.site-footer')).toContainText(`© ${new Date().getFullYear()} Mete Uçar`);
    });
  });
}

test('sitemap ve robots.txt', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://meteucar.com/sitemap-index.xml');

  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  expect(sitemap).toContain('<loc>https://meteucar.com/</loc>');
  expect(sitemap).toContain('<loc>https://meteucar.com/en/</loc>');
  expect(sitemap).not.toContain('404');
});

test('404 sayfasinda hreflang/JSON-LD yok', async ({ page }) => {
  await page.goto('/404');
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('iletisim karti gecerli <dl>: her <dd> bir <dt> ile (K7)', async ({ page }) => {
  await page.goto('/');
  const list = page.locator('.contact-info-list');
  await expect(list.locator('dt')).toHaveCount(3);
  await expect(list.locator('dd')).toHaveCount(3);
});

test('stack strip: etiketler grup basliginin hemen altinda (T4)', async ({ page }) => {
  await page.goto('/');
  for (const group of await page.locator('.stack-group').all()) {
    const label = await group.locator('.stack-group-label').boundingBox();
    const tags = await group.locator('.tag-list').boundingBox();
    // baslik ile etiketler arasindaki bosluk flex gap'i (12px) kadar olmali
    expect(tags!.y - (label!.y + label!.height)).toBeLessThanOrEqual(14);
  }
});

test('nav CTA: mobilde gizli, masaustunde gorunur (Button specificity)', async ({ page }, testInfo) => {
  await page.goto('/');
  const cta = page.locator('.site-header .nav-cta-btn');
  if (testInfo.project.name === 'mobile') await expect(cta).toBeHidden();
  else await expect(cta).toBeVisible();
});

test('design system: Inter yuklenmiyor, form gonder butonu submit tipinde', async ({ page }) => {
  const fonts: { url: string; bytes: number }[] = [];
  page.on('requestfinished', async (r) => {
    if (r.resourceType() !== 'font') return;
    const sizes = await r.sizes();
    fonts.push({ url: r.url(), bytes: sizes.responseBodySize });
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  const families = await page.evaluate(() => [...document.fonts].map((f) => f.family));
  expect(families.some((f) => f.startsWith('Inter'))).toBe(false);
  // Font butcesi (TR sayfasi): Turkce karakterler latin-ext altkumesini de
  // gerektirdigi icin Sans + Mono x (latin, latin-ext) = 4 dosya. Serif italik
  // yalnizca .emph kullanilinca iner.
  expect(fonts.length).toBeLessThanOrEqual(4);
  expect(fonts.reduce((a, f) => a + f.bytes, 0)).toBeLessThanOrEqual(125 * 1024);
  await expect(page.locator('#contact-form button[type="submit"]')).toHaveCount(1);
});

// Grid cocuklarinin reveal gecisi (opacity + transform, stagger gecikmeli)
// kartlarin kendi transition kurallari tarafindan ezilmemeli.
async function revealTiming(page: import('@playwright/test').Page, selector: string, index: number) {
  return page.locator(selector).nth(index).evaluate((el) => {
    const cs = getComputedStyle(el);
    const props = cs.transitionProperty.split(',').map((s) => s.trim());
    const delays = cs.transitionDelay.split(',').map((s) => s.trim());
    // CSS: delay listesi kisaysa dongusel tekrarlanir
    const delayOf = (p: string) => {
      const i = props.indexOf(p);
      return i < 0 ? null : delays[i % delays.length];
    };
    return { props, delays, opacity: delayOf('opacity'), transform: delayOf('transform'), colorDelay: delayOf('border-color') };
  });
}

test('reveal: proje ve yazi kartlarinda opacity gecisi + stagger gecikmesi', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/theme-transitions-enabled/);
  for (const sel of ['.project-grid > .work-card', '.article-grid > .article-card']) {
    const first = await revealTiming(page, sel, 0);
    expect(first.props, sel).toContain('opacity');
    expect(first.props, sel).toContain('transform');
  }
  const second = await revealTiming(page, '.project-grid > .work-card', 1);
  expect(second.opacity).toBe('0.05s');
  expect(second.transform).toBe('0.05s');
  // renk gecisleri gecikmesiz kalir
  expect(second.colorDelay).toBe('0s');
});

test('reveal: reduced-motion altinda tum gecikmeler 0s', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/theme-transitions-enabled/);
  for (const sel of ['.project-grid > .work-card', '.article-grid > .article-card', '.reveal-item']) {
    for (const el of await page.locator(sel).all()) {
      const delays = await el.evaluate((e) => getComputedStyle(e).transitionDelay.split(',').map((s) => s.trim()));
      expect(delays.every((d) => d === '0s'), `${sel}: ${delays}`).toBe(true);
    }
  }
  await context.close();
});

// Tek font preload'u: Instrument Sans latin (ilk ekrandaki metnin tamami).
// Hash'li dosya adina guvenilmez; indirilen baytlar repodaki dosyayla karsilastirilir.
test('font preload: tam 1 adet, Instrument Sans latin', async ({ page, request }) => {
  const { readFile } = await import('node:fs/promises');
  const expected = await readFile('src/assets/fonts/instrument-sans/instrument-sans-latin.woff2');
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    const preloads = page.locator('link[rel="preload"][as="font"]');
    await expect(preloads).toHaveCount(1);
    const href = (await preloads.getAttribute('href'))!;
    const body = await (await request.get(href)).body();
    expect(body.equals(expected), `${path}: ${href} instrument-sans-latin.woff2 degil`).toBe(true);
  }
});

// Performans: sayfada tek scroll dinleyicisi (ortak rAF dongusu, src/lib/scroll.ts)
test('scroll: tek dinleyici', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __scrollListeners: number };
    w.__scrollListeners = 0;
    for (const target of [EventTarget.prototype]) {
      const orig = target.addEventListener;
      target.addEventListener = function (this: EventTarget, type: string, ...rest: unknown[]) {
        if (type === 'scroll' && (this === window || this === document)) w.__scrollListeners++;
        return (orig as (...a: unknown[]) => void).call(this, type, ...rest);
      } as typeof orig;
    }
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await page.evaluate(() => (window as unknown as { __scrollListeners: number }).__scrollListeners)).toBe(1);
});

async function progressScale(page: import('@playwright/test').Page) {
  return page.locator('#scroll-progress').evaluate((el) => {
    const m = getComputedStyle(el).transform;
    return m === 'none' ? 1 : new DOMMatrix(m).a;
  });
}
async function scrollToEnd(page: import('@playwright/test').Page) {
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(200);
}

for (const mode of ['css', 'js'] as const) {
  test(`scroll progress (${mode}): width degil transform scaleX`, async ({ page }) => {
    if (mode === 'js') {
      // scroll-timeline desteklemeyen tarayiciyi taklit et: JS yedegi devreye girer
      await page.addInitScript(() => {
        const orig = CSS.supports.bind(CSS);
        CSS.supports = ((...a: [string, string?]) =>
          (a.join(' ').includes('animation-timeline') ? false : orig(...(a as [string])))) as typeof CSS.supports;
        document.addEventListener('DOMContentLoaded', () => {
          const s = document.createElement('style');
          s.textContent = '.scroll-progress{animation:none !important}';
          document.head.append(s);
        });
      });
    }
    await page.goto('/');
    const bar = page.locator('#scroll-progress');
    const vw = page.viewportSize()!.width;
    expect((await bar.boundingBox())!.width).toBeCloseTo(0, 0);
    await expect(bar).toHaveCSS('width', `${vw}px`);
    await scrollToEnd(page);
    expect(await progressScale(page)).toBeCloseTo(1, 2);
    if (mode === 'js') expect(await bar.evaluate((el) => el.style.width)).toBe('');
  });
}

test('scroll progress: reduced-motion altinda da kaydirmayi izler', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await scrollToEnd(page);
  expect(await progressScale(page)).toBeCloseTo(1, 2);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
  expect(await progressScale(page)).toBeCloseTo(0, 2);
  await context.close();
});

// CLS < 0.05: yukleme + tum sayfayi kaydirma boyunca (kullanici girdisi
// sonrasi olmayan) layout shift toplami
test('CLS < 0.05', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!e.hadRecentInput) w.__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 30));
    }
  });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.05);
});
