# meteucar.com

Kişisel portfolyo sitem — kurumsal projelerde full-stack engineer olarak
çalışmalarımı, yazılarımı ve projelerimi bir araya getiriyor.

**Canlı:** https://meteucar.com

## Teknolojiler

- **[Astro](https://astro.build)** — içerik odaklı, minimum JavaScript ile
  hızlı statik site
- **TypeScript**
- **Elde yazılmış CSS** — CSS custom property'leriyle kurulmuş tasarım
  token'ları (`src/styles/tokens.css`), framework yok
- İçerik yönetimi için **Astro Content Collections** (Zod şemalı)
- **Astro Fonts API** (local) — fontlar repoda (`src/assets/fonts/`, OFL); build ağa bağlı değil
  (3. taraf istek yok, fallback metrikleri eşlenmiş)
- **@astrojs/sitemap**, Open Graph ve JSON-LD (`src/lib/seo.ts`)
- **Playwright** — smoke testleri ve görsel regresyon
- **Formspree** — iletişim formu
- **Netlify** — CI/CD ve hosting

## Öne çıkan özellikler

- Açık/koyu tema (sistem tercihi + kalıcı toggle, ilk boyamada flash yok)
- Erişilebilirlik (WCAG AA), `prefers-reduced-motion` desteği
- Dokunmatik cihazlarda 44px'lik dokunma hedefleri, farede özgün yoğun tasarım
- Performans odaklı: optimize görseller, düşük CLS, minimum JS
- İçerik (projeler, yazılar) markdown dosyalarından besleniyor

## Geliştirme

```bash
npm install
npm run dev      # localhost:4321
npm run build    # üretim derlemesi (dist/)
npm run preview  # derlemeyi yerelde önizle

npm run check    # astro check (TypeScript + .astro tip kontrolü)
npm test         # Playwright testleri (önce npm run build)
npm run og       # paylaşım görsellerini (public/og-*.png) yeniden üret (önce build)
```

### Görsel regresyon

Görsel testler (`tests/visual.spec.ts`) font render'ı işletim sistemine göre
değiştiği için yalnızca Linux'ta (CI) koşar; baseline'lar
`tests/__screenshots__/linux/` altında tutulur.

- Baseline eksikse test **başarısız** olur (CI `--update-snapshots=none`).
  Yeni bir ekran görüntüsü testi ekleyen PR, baseline'ını da commit'ler.
- **Tasarım bilinçli olarak değiştiyse:** baseline'ları CI ile aynı imajda
  yerelde üretin (imaj sürümü `@playwright/test` ile aynı olmalı; anonim
  `node_modules` volume'ü Windows/macOS'ta derlenmiş native paketleri gizler):

  ```sh
  docker run --rm -v "${PWD}:/work" -v /work/node_modules -w /work     mcr.microsoft.com/playwright:v1.65.2-noble     bash -c "npm ci && npm run build && npx playwright test --update-snapshots"
  ```

  Alternatif: Actions → CI → *Run workflow* → `update_snapshots` işaretli
  çalıştırın, `visual-baselines-linux` artifact'ını commit edin.
- **Yerelde denemek için:** `VISUAL=1 npm test` (çıktısı git'e girmez).

## Yapı

```text
src/
├── components/     # bölüm bileşenleri (Hero, Projects, Contact, ...)
├── content/
│   ├── projects/   # her proje bir markdown dosyası
│   └── articles/   # her yazı bir markdown dosyası
├── layouts/        # BaseLayout: head, SEO, tema script'i, global script'ler
├── lib/            # seo.ts: Open Graph + JSON-LD, sosyal linkler
├── pages/          # index.astro, en/index.astro, 404.astro
└── styles/         # tokens.css (tasarım token'ları) + global.css
scripts/og.mjs      # paylaşım görseli üretici
tests/              # Playwright: smoke + görsel regresyon
```

## İçerik ekleme

Yeni bir proje veya yazı eklemek için ilgili klasöre bir markdown dosyası
bırakmak yeterli. Frontmatter alanları `src/content.config.ts` içindeki Zod
şemasıyla doğrulanır; eksik veya hatalı bir alan varsa derleme hata verir.
