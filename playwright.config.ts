import { defineConfig, devices } from '@playwright/test';

// Testler build ciktisina (astro preview) karsi kosar: kullanicinin gordugu
// statik site neyse o test edilir. Once `npm run build` gerekir; CI bunu yapar.
const PORT = 4321;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Gorsel baseline'lar yalnizca Linux'ta (CI) uretilir ve karsilastirilir;
  // font render'i isletim sistemine gore degistigi icin platform yolda tutulur.
  snapshotPathTemplate: 'tests/__screenshots__/{platform}/{projectName}/{arg}{ext}',
  expect: {
    // Mutlak piksel siniri: oran (%1) tam sayfa goruntude ~10k+ pikseli yutuyor ve
    // gercek degisiklikleri (bolum kalkmasi, baslik 2px) kaciriyordu. 200, olculen
    // render gurultusunun (mobil 404'te ~47px) ustunde, gercek degisikliklerin altinda.
    toHaveScreenshot: { maxDiffPixels: 200, animations: 'disabled' },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `npx astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
});
