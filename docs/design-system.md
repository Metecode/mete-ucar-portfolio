# Design system — "Kayıt Defteri" (Ledger)

Site, doldurulmuş ve doğrulanmış bir kurumsal kayıt gibi okunur: numaralı alanlar,
ince cetveller, mono künyeler, tek bir karbon-mavi mürekkep vurgusu.

Kaynaklar:

- Token'lar: [`src/styles/tokens.css`](../src/styles/tokens.css)
- UI bileşenleri: [`src/components/ui/`](../src/components/ui/)
- Denetim: `npm run tokens` (CI'da da koşar)

## Kurallar

1. Bileşenlerde ham renk (hex/rgb/hsl), ham süre (ms/s), ham easing
   (`cubic-bezier`) ya da ham yazı boyutu yazılmaz; her şey bir token'dan gelir.
   `font-size` yalnızca `var(--step-*)` olabilir. `npm run tokens` bunu
   denetler. Bilinçli bir istisna aynı satıra `/* tokens-allow */` yorumuyla
   işaretlenir.
2. Gölge yok: derinlik yüzey adımlarıyla verilir (`--paper` → `--paper-raised`).
   Tek istisna `--overlay-shadow` (mobil menü, imleci takip eden önizleme).
3. Köşe kuralı: header kontrolleri (nav kapsülü, dil değiştirici, tema butonu) hap/daire
   (`--radius-pill`), eylem butonları 8px (`--radius-control`), kartlar 12px (`--radius-card`).
4. Dekoratif gradient, glow, glassmorphism (header blur hariç), bento ve marquee yok.
5. Aynı ekranda en fazla bir hareketli öğe dikkat çeker. Sayfa yüklenince tek giriş
   vardır: hero satır açılışı (byline, alt metin ve eylemler aynı dizinin parçası).
   Nav ve hero fotoğrafı ilk boyamada görünür. Scroll'da tek reveal türü: `.reveal`
   (opacity + 12px yükseliş, grid çocuklarında `--i × --stagger`). Header yüksekliği
   sabittir (`--header-h`: mobil 60, 860px+ 76); scroll'da yalnızca zemin opaklığı ve
   alt çizgi değişir.
6. Animasyonlar yalnızca `transform`, `opacity` ve `clip-path` üzerinde çalışır;
   başlangıç durumları `html.js` altında tanımlanır (JS yoksa içerik görünür).
   **Bilinçli istisna:** `TextLink` alt çizgisi `background-size` ile anime edilir
   (accent katmanı 0 → %100). Çizgi metnin satır kırılımlarını izlemeli; bunu
   `transform` ya da `clip-path` ile çok satırlı bir linkte yapmak mümkün değil.
   Süre kısa (`--dur-2`) ve yalnızca hover'da çalıştığı için maliyeti ihmal edilebilir.
7. Etiketler cümle düzenindedir: büyük harf + geniş harf aralığı (`text-transform:
   uppercase`) yok. Mono ve numaralı yapı (`01 · Arayüz`) imza öğesidir. Hiçbir metin
   `--step--2` (11.5px) altına inmez.
8. Accent süs değildir: yalnızca aktif durum, numara ve link. Grup noktaları,
   kart şeritleri gibi dekoratif öğeler nötr (`--ink-3`, `--rule`).
9. Boşluklar 4px ızgarasındadır (`--space-*` ya da 4'ün katı). İstisna: kontrol
   içindeki 1–2px nudge'lar, tam ortalayan negatif marjlar ve dil hapının 3px iç
   geometrisi.
10. Türkçe hitap "siz"dir (form mesajları, boş durumlar, ipuçları dahil).

## Renk

| Rol | Token | Koyu | Açık | Kullanım |
| --- | --- | --- | --- | --- |
| Kağıt | `--paper` / `--paper-raised` / `--paper-sunken` | `#0C0D0D` / `#151717` / `#090A0A` | `#F2F3F1` / `#FAFAF9` / `#E9EBE7` | Zemin katmanları |
| Mürekkep | `--ink` / `--ink-2` / `--ink-3` | `#ECEEEC` / `#A0A5A3` / `#8C9290` | `#181A19` / `#515653` / `#626864` | Metin, açıklama, meta |
| Vurgu | `--accent` / `--accent-hover` / `--accent-on` | `#9AA3D5` / `#B4BAE0` / `#0A1020` | `#3C558B` / `#2F4575` / `#FFFFFF` | Odak, aktif çizgi, numara, link. Ekranın %5'ini geçmez |
| Cetvel | `--rule` / `--rule-strong` | `#272A2A` / `#383C3C` | `#DCDEDA` / `#C2C5C0` | Dekoratif hairline'lar |
| Kontrol sınırı | `--rule-control` | `#626766` | `#858A86` | Input/textarea çerçevesi (UI, ≥3:1) |
| Durum | `--ok` / `--error` | `#6FCF8E` / `#FF8A7A` | `#1F7A4D` / `#B42A2A` | Form sonucu |

`--paper` değerleri [`src/lib/theme.ts`](../src/lib/theme.ts) içindeki
`theme-color` ile aynı olmalı; denetim bunu da kontrol eder.

### Kontrast (WCAG 2.2 AA)

Metin ≥ 4.5:1, UI sınırı ve odak halkası ≥ 3:1. Tablo `npm run tokens -- --write`
ile üretilir; elle düzenlenmez.

<!-- contrast:start -->
| On plan | Zemin | Rol | Esik | Koyu | Acik |
| --- | --- | --- | --- | --- | --- |
| `--ink` | `--paper` | Govde, baslik | 4.5:1 | 16.69:1 ✓ | 15.71:1 ✓ |
| `--ink` | `--paper-raised` | Govde, baslik | 4.5:1 | 15.43:1 ✓ | 16.75:1 ✓ |
| `--ink` | `--paper-sunken` | Govde, baslik | 4.5:1 | 17.00:1 ✓ | 14.58:1 ✓ |
| `--ink-2` | `--paper` | Aciklama | 4.5:1 | 7.79:1 ✓ | 6.72:1 ✓ |
| `--ink-2` | `--paper-raised` | Aciklama | 4.5:1 | 7.20:1 ✓ | 7.17:1 ✓ |
| `--ink-2` | `--paper-sunken` | Aciklama | 4.5:1 | 7.93:1 ✓ | 6.24:1 ✓ |
| `--ink-3` | `--paper` | Meta, etiket | 4.5:1 | 6.14:1 ✓ | 5.12:1 ✓ |
| `--ink-3` | `--paper-raised` | Meta, etiket | 4.5:1 | 5.68:1 ✓ | 5.46:1 ✓ |
| `--ink-3` | `--paper-sunken` | Meta, etiket | 4.5:1 | 6.26:1 ✓ | 4.75:1 ✓ |
| `--accent` | `--paper` | Link, numara | 4.5:1 | 7.95:1 ✓ | 6.59:1 ✓ |
| `--accent` | `--paper-raised` | Link, numara | 4.5:1 | 7.35:1 ✓ | 7.02:1 ✓ |
| `--ok` | `--paper` | Basari mesaji | 4.5:1 | 10.19:1 ✓ | 4.78:1 ✓ |
| `--ok` | `--paper-raised` | Basari mesaji | 4.5:1 | 9.42:1 ✓ | 5.09:1 ✓ |
| `--error` | `--paper` | Hata mesaji | 4.5:1 | 8.50:1 ✓ | 5.71:1 ✓ |
| `--error` | `--paper-raised` | Hata mesaji | 4.5:1 | 7.86:1 ✓ | 6.08:1 ✓ |
| `--accent-on` | `--accent` | Accent zemin uzerinde metin | 4.5:1 | 7.74:1 ✓ | 7.33:1 ✓ |
| `--accent-on` | `--accent-hover` | Accent zemin uzerinde metin | 4.5:1 | 9.97:1 ✓ | 9.42:1 ✓ |
| `--paper` | `--ink` | Primary buton metni (normal / hover) | 4.5:1 | 16.69:1 ✓ | 15.71:1 ✓ |
| `--paper` | `--accent` | Primary buton metni (normal / hover) | 4.5:1 | 7.95:1 ✓ | 6.59:1 ✓ |
| `--rule-control` | `--paper` | Form kontrolu siniri (UI) | 3:1 | 3.38:1 ✓ | 3.16:1 ✓ |
| `--rule-control` | `--paper-raised` | Form kontrolu siniri (UI) | 3:1 | 3.13:1 ✓ | 3.36:1 ✓ |
| `--accent` | `--paper` | Odak halkasi (UI) | 3:1 | 7.95:1 ✓ | 6.59:1 ✓ |
| `--accent` | `--paper-raised` | Odak halkasi (UI) | 3:1 | 7.35:1 ✓ | 7.02:1 ✓ |
<!-- contrast:end -->

## Tipografi

| Aile | Token | Kullanım |
| --- | --- | --- |
| Instrument Sans (değişken: `wght` 400–600, `wdth` 75–100) | `--font-sans` | Başlık + gövde. Dar genişlik (`font-stretch`) hero başlığı için |
| Instrument Serif, yalnızca italik | `--font-serif` (`.emph`) | Tek kelimelik vurgu, makale başlıkları |
| JetBrains Mono | `--font-mono` | Alan etiketi, numara, künye |

Fontlar repodadır (`src/assets/fonts/`, her ailenin yanında `OFL.txt`) ve Astro Fonts
API'nin local sağlayıcısıyla servis edilir: build ağa bağlı değildir. Dosyalar Google
Fonts'un `latin` + `latin-ext` alt kümeleridir (Türkçe: `ı` latin'de; `ş ğ İ`
latin-ext'te), `unicode-range` ile yalnızca gereken dosya iner. Yalnızca Sans
`latin` preload edilir. Bütçe (TR ana sayfa): ≤ 4 dosya, ≤ 125 KB (test edilir).

| Token | Boyut (mobil → masaüstü) | Satır yüksekliği | Kullanım |
| --- | --- | --- | --- |
| `--step-6` | `clamp(48px, 9vw, 128px)` | `--leading-6` .95 | Rezerv (dev display). Hero bunu kullanmaz |
| `--step-5` | `clamp(40px, 6vw, 80px)` | `--leading-5` 1 | Rezerv (kapanış cümlesi) |
| `--step-hero` | `clamp(34px, 5.4vw, 58px)` | `--leading-hero` 1.12 | Hero başlığı, 404 başlığı |
| `--step-section` | `clamp(30px, 3.4vw, 40px)` | `--leading-section` 1.15 | Bölüm başlığı (tüm `h2`) |
| `--step-3` | `clamp(24px, 2.6vw, 32px)` | `--leading-3` 1.2 | Lead madde başlığı |
| `--step-2` | `20px` | `--leading-2` 1.35 | Alt başlık (madde, proje, öne çıkan yazı) |
| `--step-1` | `17px` | `--leading-1` 1.6 | Lead paragraf |
| `--step-0` | `16px` | `--leading-0` 1.65 | Gövde |
| `--step--1` | `13px` | `--leading--1` 1.5 | Meta, form etiketi |
| `--step--2` | `11.5px` | `--leading--2` 1.4 | Künye, numara (mono). En küçük boyut |

Hiyerarşi kuralı: bölüm başlığı (`--step-section`) her genişlikte bölüm içindeki
alt başlıklardan (`--step-3` ve altı) büyüktür. Buton ve metin linki `--step--1`.

## Boşluk, layout, kırılımlar

- Boşluk (4 px taban): `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 24 · `-6` 32 ·
  `-7` 48 · `-8` 64 · `-9` 96 · `-10` 128 · `-11` 160
- `--container` 1120px (F3–F5'te 1240px'e genişleyecek) · `--measure` 65ch ·
  `--gutter` `clamp(20px, 4vw, 48px)`
- Kırılımlar (media query'ler yalnızca bunları kullanır): **640 · 860 · 1100 · 1440 px**.
  Bileşen içi düzen için container query tercih edilir.

## Border ve radius

- Her yerde `--border-w` (1px). Odak: `--focus-w` 2px `--accent`, `--focus-offset` 3px; asla kaldırılmaz.
- Köşeler yumuşak ama hap değil. Token adları role göre; değer değişirse kullanan yer değişmez:

| Token | Değer | Kullanım |
| --- | --- | --- |
| `--radius-control` | 8px | Eylem butonu (header'daki "İletişim" CTA'sı dahil), input/textarea, skip link |
| `--radius-card` | 12px | Kart (proje, yazı, iletişim), görsel çerçevesi (portre, foto), diyagram düğümü, boş durum |
| `--radius-tag` | 6px | Etiket (`TagList`, diyagram notu); kendi köşesi olmayan öğede odak halkası |
| `--radius-pill` | 999px | Yalnızca header kontrolleri: nav kapsülü, dil değiştirici, tema butonu (38px daire) |

- Odak halkası öğenin kendi köşesini izler: global kural `:where(:focus-visible)` ile
  özgüllüğü 0 tutar, böylece buton ya da kart odakta köşesini kaybetmez.

## Hareket

| Token | Değer | Kullanım |
| --- | --- | --- |
| `--dur-1` | 120ms | Press, toggle |
| `--dur-2` | 200ms | Hover renk/çizgi |
| `--dur-3` | 360ms | Menü, dil hapı, açılır detay, tema geçişi |
| `--dur-4` | 640ms | Scroll reveal |
| `--dur-5` | 900ms | Hero satır açılışı |
| `--dur-trace` | 5s | Entegrasyon diyagramı: tek istek turu (T), 2 tur oynar |
| `--stagger` | 50ms | Ardışık öğeler: `calc(var(--i) * var(--stagger))` |
| `--ease-out` | `cubic-bezier(.2,.7,.2,1)` | Genel |
| `--ease-emph` | `cubic-bezier(.16,1,.3,1)` | Reveal, büyük girişler |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | Cetvel çizimi, FLIP |

`prefers-reduced-motion: reduce` altında tüm geçişler kapanır.

## Bileşenler

| Bileşen | Props | Not |
| --- | --- | --- |
| `Button` | `variant` `primary` \| `secondary`, `size` `sm` (40px) \| `md` (48px), `icon`, `href?` | `href` varsa `<a>`, yoksa `<button type="button">`. Press `scale(.97)`. Loading durumunda genişlik sabit kalır (F5: Contact gönder butonu metin yerine gösterge aldığında yer değiştirmez; normal durumdaki genişlik `min-width` olarak korunur) |
| `TextLink` | `href`, `external?`, `icon?`, `tone` `default` \| `muted` \| `accent` | Alt çizgi hover'da accent ile soldan sağa çizilir; 44px dokunma hedefi |
| `FieldLabel` | `no?`, `as?` | `01 Bankasürans platformu`: imza öğesi |
| `TagList` | `items`, `label?` | Mono, `--radius-tag` (6px) köşe; hap değil |
| `Icon` | `name`, `size?` | `arrow-right`, `arrow-up-right`, `download`, `sun`, `moon`; diyagram katmanları için `window`, `shield-check`, `server`, `database`, `box` (24'lük grid, 20px). Hepsi `aria-hidden` |

### Etkileşim durumları

| Durum | Kural |
| --- | --- |
| Hover (`pointer: fine`) | Renk/çizgi değişimi `--dur-2`; ok ikonu 3 px kayar |
| Active | `scale(.97)`, `--dur-1` |
| Focus-visible | 2px accent outline, 3px offset |
| Disabled | %50 opaklık, `cursor: not-allowed` |
| Invalid | Alt çizgi `--error`, altında mesaj, `aria-invalid="true"` (F5) |
| Success | Form makbuza dönüşür; `--ok` (F5) |
