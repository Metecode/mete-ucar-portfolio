// Gorsel regresyon: redesign boyunca her fazin neyi degistirdigi gorunur olsun.
// Baseline'lar Linux'ta (CI) uretilir; Windows/macOS'ta font render'i farkli
// oldugu icin bu testler orada atlanir. Baseline guncellemek icin bkz. README.
import { test, expect, type Page } from '@playwright/test';

// VISUAL=1 ile yerelde de kosturulabilir (tests/__screenshots__/win32 vb. git'e girmez).
test.skip(process.platform !== 'linux' && !process.env.VISUAL, 'Gorsel baseline yalnizca Linux (CI) icin');

// Animasyonlari bitmis duruma getir: reveal'lar, hero ve nav girisleri.
async function settle(page: Page) {
  await page.evaluate(async () => {
    document.querySelectorAll('.reveal, .reveal-item, .reveal-wipe').forEach((el) => el.classList.add('is-visible'));
    document.getElementById('hero')?.classList.add('is-ready');
    document.body.classList.add('is-ready');
    await document.fonts.ready;
  });
  // lazy gorseller: sayfayi bastan sona gez ki hepsi yuklensin
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img')) img.loading = 'eager';
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
}

// Yalnizca viewport (fullPage degil): baseline'lar kucuk kalir (toplam <= 2 MB)
// ve diff'ler ilk ekrandaki degisikliklere odaklanir. Fotograf/ekran goruntusu
// piksel olarak tasarimin parcasi degil; maskelenir ki gorsel degisince (yeni
// portre, yeni proje ekrani) test kirmizi olmasin, dosyalar da sisirmesin.
const MASK = ['.hero-photo-frame img', '.project-card img', '.photo-card img'];
const shot = (page: Page) => ({ fullPage: false, mask: MASK.map((s) => page.locator(s)) });

for (const theme of ['dark', 'light'] as const) {
  for (const path of ['/', '/en/']) {
    test(`ana sayfa ${path} ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(path);
      await settle(page);
      await expect(page).toHaveScreenshot(`home-${path === '/' ? 'tr' : 'en'}-${theme}.png`, shot(page));
    });
  }
}

test('404', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/404');
  await settle(page);
  await expect(page).toHaveScreenshot('404-dark.png', shot(page));
});
