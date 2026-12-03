// Faz 0 kabul kriterlerinin otomatik kontrolu: JS'siz gorunurluk, 3. taraf
// istek yoklugu, SEO etiketleri. Redesign boyunca regresyon agi olarak kalir.
import { test, expect, type Page } from '@playwright/test';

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
      for (const el of await page.locator('.reveal').all()) {
        await expect(el).toHaveCSS('opacity', '1');
        await expect(el).toHaveCSS('transform', 'none');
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

// T6: teknoloji listesi ayri bir bolum degil; Hakkimda altinda tek arac kutusu satiri.
test('arac kutusu: Hakkimda icinde, 4 grup, ayri stack bolumu yok (T6)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stack-strip')).toHaveCount(0);
  const box = page.locator('#hakkimda .toolbox');
  await expect(box).toHaveCount(1);
  await expect(box.locator('dt')).toHaveCount(4);
  await expect(box.locator('dd')).toHaveCount(4);
  await expect(box.locator('dt').first()).toHaveText('Temel');
  await expect(box.locator('dd').nth(1)).toHaveText('React Hook Form, Zod');
  // proje etiketleri yerinde kalir
  await expect(page.locator('.project-card .tag-list').first()).toBeVisible();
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
  for (const sel of ['.project-grid > .work-card', '.article-grid > .article-card', '.reveal']) {
    for (const el of await page.locator(sel).all()) {
      const delays = await el.evaluate((e) => getComputedStyle(e).transitionDelay.split(',').map((s) => s.trim()));
      expect(delays.every((d) => d === '0s'), `${sel}: ${delays}`).toBe(true);
    }
  }
  await context.close();
});

// Tek reveal turu (opacity + 12px), grid cocuklari dahil; eski turler yok.
test('reveal: tek tur, grid cocuklari da .reveal ve stagger sirali', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/theme-transitions-enabled/);
  await expect(page.locator('.reveal-item, .reveal-wipe')).toHaveCount(0);
  const kids = page.locator('.work-list > li');
  await expect(kids.first()).toHaveClass(/\breveal\b/);
  await expect(kids.nth(2)).toHaveAttribute('style', /--i:\s*2/);
  // gorunmeden once: 12px asagida, saydam (JS acik)
  const last = page.locator('.photo-grid > *').last();
  await expect(last).toHaveCSS('opacity', '0');
  await expect(last).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 12)');
});

// Yukleme girisi yalnizca hero: nav linkleri ve hero fotografi ilk boyamada gorunur.
test('giris: nav linkleri ve hero fotografi ayri girmiyor', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.locator('.hero-photo-frame')).toHaveCSS('opacity', '1');
  if (testInfo.project.name === 'desktop') {
    for (const a of await page.locator('.nav-links a').all()) {
      await expect(a).toHaveCSS('opacity', '1');
      await expect(a).toHaveCSS('transform', 'none');
    }
  }
});

// Header yuksekligi sabit: scroll'da yalnizca zemin ve alt cizgi degisir.
test('header: yukseklik scroll sirasinda degismez (masaustu 76, mobil 60)', async ({ page }, testInfo) => {
  await page.goto('/');
  const expected = testInfo.project.name === 'mobile' ? 60 : 76;
  const inner = page.locator('.nav-inner');
  const header = page.locator('.site-header');
  expect((await inner.boundingBox())!.height).toBe(expected);
  await expect(header).not.toHaveClass(/scrolled/);
  await expect(inner).not.toHaveCSS('transition-property', /height/);
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect(header).toHaveClass(/scrolled/);
  expect((await inner.boundingBox())!.height).toBe(expected);
  expect((await page.locator('.logo-mark').boundingBox())!.height).toBe(22);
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

// Yazi kartlari: tarih (<time datetime>) ve konu listesi; dile gore bicim
test('yazi kartlari: tarih ve konular', async ({ page }) => {
  for (const [path, date] of [['/', '13 Şub 2026'], ['/en/', 'Feb 13, 2026']] as const) {
    await page.goto(path);
    const cards = page.locator('.article-card');
    const n = await cards.count();
    expect(n).toBeGreaterThan(0);
    for (const card of await cards.all()) {
      await expect(card.locator('.article-meta time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
      expect(await card.locator('.article-topics li').count()).toBeGreaterThan(0);
    }
    await expect(cards.first().locator('time')).toHaveText(date);
  }
});

test('mobil menu: ilk linke odak, arka plan inert, odak tuzagi, Esc', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'hamburger yalnizca mobilde');
  await page.goto('/');
  const toggle = page.locator('#nav-toggle');
  const links = page.locator('#mobile-nav a');
  const isInert = () => page.locator('#main').evaluate((el) => (el as HTMLElement).inert);

  await toggle.click();
  await expect(links.first()).toBeFocused();
  expect(await isInert()).toBe(true);

  // son linkten Tab -> hamburger, hamburger'den Shift+Tab -> son link
  await links.last().focus();
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(links.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(links.first()).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  expect(await isInert()).toBe(false);
});

test('iletisim formu: satir ici hata (aria-invalid + aria-describedby)', async ({ page }) => {
  await page.goto('/');
  const form = page.locator('#contact-form');
  await form.locator('button[type="submit"]').click();

  for (const id of ['name', 'email', 'message']) {
    const input = form.locator(`#${id}`);
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAttribute('aria-describedby', `${id}-error`);
    await expect(page.locator(`#${id}-error`)).toBeVisible();
    await expect(page.locator(`#${id}-error`)).not.toBeEmpty();
  }
  await expect(form.locator('#name')).toBeFocused();

  // yazdikca duzelir
  await form.locator('#name').fill('Ada');
  await expect(form.locator('#name')).not.toHaveAttribute('aria-invalid');
  await expect(form.locator('#name')).not.toHaveAttribute('aria-describedby');
  await expect(page.locator('#name-error')).toBeHidden();

  // gecersiz e-posta kendi mesajini alir
  await form.locator('#email').fill('ada@');
  await expect(page.locator('#email-error')).toHaveText('Geçerli bir e-posta adresi girin, ör. ad@ornek.com.');
});

test('iletisim formu: gonderilirken buton genisligi sabit', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((r) => { release = r; });
  await page.route('https://formspree.io/**', async (route) => {
    await held;
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/');
  const form = page.locator('#contact-form');
  const btn = form.locator('button[type="submit"]');
  await form.locator('#name').fill('Ada');
  await form.locator('#email').fill('ada@example.com');
  await form.locator('#message').fill('Merhaba');
  await btn.scrollIntoViewIfNeeded();
  const before = (await btn.boundingBox())!.width;

  await btn.click();
  await expect(btn).toHaveAttribute('aria-busy', 'true');
  await expect(btn).toBeDisabled();
  expect((await btn.boundingBox())!.width).toBe(before);
  await expect(page.locator('#form-status')).toHaveText('Gönderiliyor...');

  release();
  await expect(page.locator('#form-status')).toHaveClass(/is-success/);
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

// Entegrasyon diyagrami ("istek izi"): role="group" + anlamli aria-label (iki
// dil), 4 katman + dagitim seridi gercek <button>. Animasyon yalnizca
// gorunurken ve 2 tur; secim aria-pressed + aria-live paneli; reduced-motion'da
// animasyon yok ama etkilesim calisir. AI dugumu yok.
const DETAIL = {
  tr: [
    /^Komisyon ve kampanya ekranlarının React \/ TypeScript \/ MUI mimarisini kurdum\./,
    /^CAS single sign-on entegrasyonu;/,
    /^Raporlama ve kampanya verileri için kurumsal/,
    /^Server-side sayfalama, filtreleme ve sıralama/,
    /^Docker \/ nginx dağıtımına destek$/,
  ],
  en: [
    /^I built the React \/ TypeScript \/ MUI architecture/,
    /^CAS single sign-on integration;/,
    /^Spring Boot REST services for reporting/,
    /^Server-side pagination, filtering and sorting/,
    /^Support for Docker \/ nginx deployment$/,
  ],
};

for (const { path, label, lang } of [
  { path: '/', label: /^Ürün akışı: .*Spring Boot REST/, lang: 'tr' as const },
  { path: '/en/', label: /^Product flow: .*Spring Boot REST/, lang: 'en' as const },
]) {
  test(`entegrasyon diyagrami: erisilebilir ad ve 4 dugum ${path}`, async ({ page }) => {
    await page.goto(path);
    const flow = page.getByRole('group', { name: label });
    await expect(flow).toHaveCount(1);
    await expect(flow.locator('.trace-node:not(.trace-deploy)')).toHaveCount(4);
    // 4 katman + dagitim: hepsi gercek buton, basta hicbiri secili degil
    const buttons = flow.getByRole('button', { pressed: false });
    await expect(buttons).toHaveCount(5);
    await expect(flow.getByRole('button', { name: /01 · .*React \+ MUI/i })).toHaveCount(1);
    await expect(flow.getByRole('button', { name: /CAS SSO/ })).toHaveCount(1);
    await expect(flow).not.toContainText(/LLM|\bAI\b/);
    await expect(flow.locator('.trace-step')).toHaveCount(4);
  });

  test(`entegrasyon diyagrami: secim, panel metni, Esc ${path}`, async ({ page }) => {
    await page.goto(path);
    const flow = page.getByRole('group', { name: label });
    await flow.scrollIntoViewIfNeeded();
    const nodes = flow.locator('.trace-node');
    const panel = flow.locator('.trace-detail');
    const text = flow.locator('.trace-detail-text');
    await expect(panel).toHaveAttribute('aria-live', 'polite');
    await expect(text).toHaveText('');

    await nodes.nth(1).click();
    await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'true');
    for (const k of [0, 2, 3, 4]) await expect(nodes.nth(k)).toHaveAttribute('aria-pressed', 'false');
    await expect(text).toHaveText(DETAIL[lang][1]);
    await expect(nodes.nth(0)).toHaveCSS('opacity', '0.45');
    await expect(flow.locator('.trace-node[aria-pressed="true"] .trace-glow')).toHaveCSS('opacity', '1');
    // secim animasyonu durdurur
    await expect(flow).not.toHaveClass(/is-flowing/);

    // baska katman: secim gecer; dagitim seridi de secilebilir
    await nodes.nth(4).click();
    await expect(nodes.nth(4)).toHaveAttribute('aria-pressed', 'true');
    await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'false');
    await expect(text).toHaveText(DETAIL[lang][4]);

    await page.keyboard.press('Escape');
    await expect(flow.getByRole('button', { pressed: true })).toHaveCount(0);
    await expect(text).toHaveText('');

    // Kapat butonu da kapatir, odak secili katmana doner
    await nodes.nth(3).click();
    await expect(text).toHaveText(DETAIL[lang][3]);
    await flow.locator('.trace-detail-close').click();
    await expect(nodes.nth(3)).toHaveAttribute('aria-pressed', 'false');
    await expect(text).toHaveText('');
    await expect(nodes.nth(3)).toBeFocused();

    // tiklama ac/kapa (dokunmatikte tek yol bu)
    await nodes.nth(2).click();
    await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await nodes.nth(2).click();
    await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'false');
  });
}

test('entegrasyon diyagrami: klavye odagi ve hover secer', async ({ page }, testInfo) => {
  await page.goto('/');
  const flow = page.locator('.trace');
  const nodes = flow.locator('.trace-node');
  await nodes.nth(0).focus();
  await expect(nodes.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(flow.locator('.trace-detail-text')).toHaveText(DETAIL.tr[0]);
  await page.keyboard.press('Tab');
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'false');

  // hover yalnizca ince isaretcide (masaustu); dokunmatik projede atlanir
  if (testInfo.project.name !== 'desktop') return;
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await nodes.nth(2).hover();
  await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(1, 1);
  await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'false');
});

// Mobil sikistirma: 390px'te diyagram (dugumler + dagitim) ve iz seridi
// birlikte en fazla 520px. Dugumler yatay satir, baglantilar 24px.
test('entegrasyon diyagrami: 390px genislikte diyagram + iz seridi <= 520px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    const flow = page.locator('.trace');
    await flow.scrollIntoViewIfNeeded();
    const box = await flow.boundingBox();
    expect(box!.height, `${path} .trace yuksekligi`).toBeLessThanOrEqual(520);
    await expect(flow.locator('.trace-link').first()).toHaveCSS('height', '24px');
    // ikon solda, metin sagda: ikonun sag kenari kicker'in solunda
    const icon = await flow.locator('.trace-node .trace-icon').first().boundingBox();
    const kicker = await flow.locator('.trace-node .trace-kicker').first().boundingBox();
    expect(icon!.x + icon!.width).toBeLessThanOrEqual(kicker!.x);
    // "CAS SSO" adin yaninda (ayni satirda)
    const title = await flow.locator('.trace-node').nth(1).locator('.trace-title').boundingBox();
    const note = await flow.locator('.trace-note').boundingBox();
    expect(note!.x).toBeGreaterThan(title!.x + title!.width - 1);
    expect(Math.abs((note!.y + note!.height / 2) - (title!.y + title!.height / 2))).toBeLessThan(6);
  }
});

// calisan (bitmemis) istek izi animasyonlari; biten CSS animasyonu listeden duser
const runningTrace = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter(
    (a) => (a as CSSAnimation).animationName?.startsWith('trace-') && a.playState !== 'finished').length);
// 4 dugum + dagitim overlay'i, 4 iz noktasi, 3 dolgu, 3 paket
const TRACE_ANIMS = 15;

test('entegrasyon diyagrami: gorunurken 2 tur oynar, durur, yeniden girince tekrar', async ({ page }) => {
  await page.goto('/');
  const flow = page.locator('.trace');
  const packet = flow.locator('[data-link="0"] .trace-packet');
  // ilk ekranda degil: animasyon yok
  await expect(packet).toHaveCSS('animation-name', 'none');
  expect(await runningTrace(page)).toBe(0);

  await flow.scrollIntoViewIfNeeded();
  await expect(packet).toHaveCSS('animation-name', 'trace-packet-0');
  await expect(packet).toHaveCSS('animation-iteration-count', '2');
  await expect(packet).toHaveCSS('animation-duration', '5s');
  await expect.poll(() => runningTrace(page)).toBe(TRACE_ANIMS);
  // 2 tur (2 x 5s) sonra hepsi biter
  await expect.poll(() => runningTrace(page), { timeout: 15_000 }).toBe(0);

  // ekrandan cikip yeniden girince bir kez daha oynar
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(packet).toHaveCSS('animation-name', 'none');
  await flow.scrollIntoViewIfNeeded();
  await expect.poll(() => runningTrace(page)).toBe(TRACE_ANIMS);
});

test('entegrasyon diyagrami: reduced-motion altinda animasyon yok, etkilesim calisir', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const flow = page.locator('.trace');
  await flow.scrollIntoViewIfNeeded();
  await expect(flow).toHaveClass(/is-flowing/);
  await expect(flow.locator('.trace-packet').first()).toHaveCSS('animation-name', 'none');
  expect(await runningTrace(page)).toBe(0);
  // ray ve ok uclari statik gorunur
  await expect(flow.locator('.trace-rail')).toHaveCount(3);
  for (const el of await flow.locator('.trace-rail, .trace-arrow').all()) await expect(el).toBeVisible();

  const nodes = flow.locator('.trace-node');
  await nodes.nth(2).click();
  await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(flow.locator('.trace-detail-text')).toHaveText(DETAIL.tr[2]);
  await page.keyboard.press('Escape');
  await expect(nodes.nth(2)).toHaveAttribute('aria-pressed', 'false');
  expect(await runningTrace(page)).toBe(0);
  await context.close();
});
