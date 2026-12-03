// Tum arayuz metinleri burada. Bilesenlerde metin HARDCODE EDILMEZ; t(key, lang)
// ile buradan okunur. tr sozlugu kaynaktir: en, Record<UIKey, string> olarak
// yazildigi icin bir anahtar unutulursa TypeScript derlemede uyarir.

export const languages = {
  tr: 'Türkçe',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'tr';

const tr = {
  // ---------- meta ----------
  'meta.title': 'Mete Uçar — Full-stack Engineer',
  'meta.description':
    'Mete Uçar — kurumsal sigorta platformlarını arayüzden servise uçtan uca geliştiren, 3 yıllık deneyimli Full-stack Engineer. React, TypeScript, Java, Spring Boot ve AI destekli geliştirme.',
  'meta.404.title': 'Sayfa bulunamadı — Mete Uçar',
  'meta.404.description':
    'Aradığınız sayfa bulunamadı. Ana sayfaya dönebilir veya doğrudan iletişime geçebilirsiniz.',

  // ---------- erisilebilirlik ----------
  'a11y.skipLink': 'İçeriğe geç',

  // ---------- nav ----------
  'nav.about': 'Hakkımda',
  'nav.work': 'Ne yapıyorum',
  'nav.projects': 'Projeler',
  'nav.writing': 'Yazılar',
  'nav.offTheClock': 'Mesai dışında',
  'nav.contact': 'İletişim',
  'nav.aria.main': 'Ana navigasyon',
  'nav.aria.mobile': 'Mobil navigasyon',
  'nav.aria.theme': 'Temayı değiştir',
  'nav.aria.menuOpen': 'Menüyü aç',
  'nav.aria.menuClose': 'Menüyü kapat',
  'nav.aria.language': 'Dili değiştir',

  // ---------- hero ----------
  'hero.line1': 'Karmaşık iş kurallarını,',
  'hero.line2': 'güvenilir sistemlere',
  'hero.line3': 'dönüştürüyorum.',
  'hero.sub':
    "32Bit'te Allianz Türkiye'nin bankasürans ve acente kampanya platformlarını uçtan uca geliştiriyorum: arayüzü React ve TypeScript ile, servisleri Java ve Spring Boot ile.",
  'hero.cta.primary': 'İletişime geç',
  'hero.byline.role': 'Full-stack engineer',
  'hero.cv.label': 'CV indir (PDF)',
  'hero.photo.alt': 'Mete Uçar',

  // ---------- arac kutusu (Hakkimda altinda) ----------
  'about.toolbox.label': 'Araç kutusu',
  'stack.core.label': 'Temel',
  'stack.forms.label': 'Form & validasyon',
  'stack.ui.label': 'Arayüz',
  'stack.backend.label': 'Backend',

  // ---------- hakkimda ----------
  'about.title': 'Hakkımda',
  'about.p1':
    "3 yıldır kurumsal ölçekte yazılım geliştiriyorum. Eylül 2023'ten beri 32Bit'te, Allianz Türkiye'nin bankasürans komisyon yönetimi ve acente kampanya platformları üzerinde çalışıyorum. Çalışma biçimim forward-deployed: müşterinin alanını ve iş kurallarını öğreniyor, ihtiyacı arayüzden servise kadar uçtan uca hayata geçiriyorum. Temiz, sürdürülebilir ve ekibin rahatça devralabileceği kod yazmaya odaklanıyorum.",
  'about.p2':
    'Ekipte kurduğum React Hook Form + Zod form katmanı ortak standart hâline geldi; raporlama ve kampanya modüllerinin arkasındaki REST servislerini de Java ve Spring Boot ile yazıyorum. Beni motive eden şey, hatanın maliyetinin yüksek olduğu sistemlerde sade ve öngörülebilir çözümler kurabilmek.',
  'about.facts.company.label': 'şirket',
  'about.facts.company.value': '32Bit · Eyl 2023 – günümüz',
  'about.facts.field.label': 'alan',
  'about.facts.field.value': 'Kurumsal sigorta platformları (Allianz Türkiye)',
  'about.facts.location.label': 'konum',
  'about.facts.location.value': 'İstanbul, Türkiye · Remote',
  'about.facts.education.label': 'eğitim',
  'about.facts.education.value': 'Sakarya Üniversitesi · Bilgisayar Mühendisliği',

  // ---------- ne yapiyorum ----------
  'work.title': 'Ne yapıyorum',
  // entegrasyon diyagrami (WhatIDo ustu); teknoloji adlari da burada ki
  // bilesende metin hardcode edilmesin
  'flow.aria':
    'Ürün akışı: React ve MUI arayüz, CAS SSO ile kimlik doğrulayan Axios servis katmanı üzerinden Spring Boot REST servislerine, oradan raporlama ve kampanya verisine bağlanır. Hepsi Docker ve nginx ile dağıtılır.',
  'flow.ui.kicker': 'Arayüz',
  'flow.ui.title': 'React + MUI',
  'flow.service.kicker': 'Servis katmanı',
  'flow.service.title': 'Axios',
  'flow.service.note': 'CAS SSO',
  'flow.api.kicker': 'Backend',
  'flow.api.title': 'Spring Boot REST',
  'flow.data.kicker': 'Veri',
  'flow.data.title': 'Raporlama / kampanya verisi',
  'flow.deploy.kicker': 'Dağıtım',
  'flow.deploy.title': 'Docker / nginx',
  // istek izi: adimlar, ipucu, detay paneli (indeks = dugum sirasi, 4 = dagitim)
  'flow.step.0': 'Ekran',
  'flow.step.1': 'Kimlik doğrulama',
  'flow.step.2': 'REST çağrısı',
  'flow.step.3': 'Sorgu',
  'flow.hint': 'Bir katmanın üzerine gelin ya da tıklayın: orada ne yaptığımı görün.',
  // dokunmatik (hover yok): ayni ipucu, yalnizca dokunma
  'flow.hint.touch': 'Bir katmana dokunun: orada ne yaptığımı görün.',
  'flow.close': 'Kapat',
  'flow.detail.0':
    'Komisyon ve kampanya ekranlarının React / TypeScript / MUI mimarisini kurdum. React Hook Form + Zod form katmanı ekibin standardı oldu.',
  'flow.detail.1':
    "CAS single sign-on entegrasyonu; Axios interceptor'larıyla merkezi kimlik doğrulama, hata yönetimi ve istek yaşam döngüsü",
  'flow.detail.2':
    'Raporlama ve kampanya verileri için kurumsal güvenlik standartlarına uygun Spring Boot REST servisleri',
  'flow.detail.3':
    'Server-side sayfalama, filtreleme ve sıralama: büyük komisyon verileri arayüzü yavaşlatmadan geziliyor.',
  'flow.detail.4': 'Docker / nginx dağıtımına destek',
  'work.card1.file': 'Bankasürans platformu',
  'work.card1.title': 'İş kuralı yoğun komisyon arayüzleri',
  'work.card1.desc':
    "Allianz Türkiye'nin komisyon yönetim sisteminin frontend'ini sıfırdan kurdum: React/TypeScript/MUI mimarisi ve ekip standardı haline gelen React Hook Form + Zod form katmanı. Katılımcılar arasında yüzdeleri otomatik normalize eden komisyon paylaşım kuralları ve ağırlıklı performans dönemi puanlama slider'ı gibi kural ağırlıklı ekranlar geliştirdim.",
  'work.card2.file': 'Veri tabloları',
  'work.card2.title': 'Büyük veri setleri için grid katmanı',
  'work.card2.desc':
    "Material React Table üzerinde server-side sayfalama, filtreleme ve sıralama yapan bir grid katmanı kurdum; büyük komisyon verileri arayüzü yavaşlatmadan gezilebiliyor.",
  'work.card3.file': 'Kampanya yönetimi',
  'work.card3.title': 'Acente hedef ve performans takibi',
  'work.card3.desc':
    'Kampanya hedef ve gerçekleşme modüllerini, çift halkalı gauge görselleştirmesi ve iş kurallarını birebir yansıtan barem hesaplamalarıyla geliştiriyorum. AgentBar performans özetini CSS container query ile kompakt/geniş çift yerleşimli ve tam i18n destekli kurdum.',
  'work.card4.file': 'Servis katmanı',
  'work.card4.title': 'Kimlik doğrulama, API ve backend',
  'work.card4.desc':
    "CAS single sign-on entegrasyonunu yaptım; Axios interceptor'larıyla merkezi kimlik doğrulama, hata yönetimi ve istek yaşam döngüsü kuran bir servis katmanı tasarladım. Raporlama ve kampanya verileri için kurumsal güvenlik standartlarına uygun Spring Boot REST servisleri yazıyor, Docker/nginx dağıtımına destek veriyorum.",
  'work.card5.file': 'AI destekli geliştirme',
  'work.card5.title': 'Ekibin AI geliştirme akışı',
  'work.card5.desc':
    'Ekibin AI destekli geliştirme akışını kurdum: yapılandırılmış bir bilgi tabanı ve konvansiyon dosyası. Claude Code ve MCP üzerine şirket içi sunumlarla ekibe tanıttım.',

  // ---------- projeler ----------
  'projects.title': 'Projeler',
  'projects.intro':
    'Kurumsal işin dışında uçtan uca kendi sorumluluğumda kurduğum projeler — gerçek link, gerçek kod.',
  'projects.empty.text': 'Şu an vitrinde proje yok. Yenileri hazırlanıyor — bu arada',
  'projects.empty.link': 'doğrudan yazabilirsiniz',
  'projects.preview.placeholder': '[ ekran görüntüsü ]',
  'projects.link.demo': 'Demo',
  'projects.link.repo': 'Repo',

  // ---------- yazilar ----------
  'writing.title': 'Yazılar',
  'writing.all': "Medium'da tümünü gör",
  'writing.topics': 'Konular',
  'writing.empty.text': 'Henüz burada yazı yok. Yeniler',
  'writing.empty.link': 'Medium hesabımda',
  'writing.empty.suffix': 'yayımlanıyor.',

  // ---------- mesai disinda ----------
  'off.title': 'Mesai dışında',
  'off.intro': 'Ekrandan uzaklaştığımda vaktimi nasıl geçirdiğim',
  'off.photo.fishing.alt': 'Gece balık tutarken',
  'off.photo.hiking.alt': 'Dağ yürüyüşünde',
  'off.photo.paddleboard.alt': 'Deniz üzerinde SUP yaparken',
  'off.photo.fishing.caption': 'Balıkçılık',
  'off.photo.hiking.caption': 'Dağ yürüyüşleri & zirve',
  'off.photo.paddleboard.caption': 'Deniz & su sporları',

  // ---------- iletisim ----------
  'contact.title': 'Birlikte çalışalım',
  'contact.intro':
    'Kurumsal ölçekli bir ürünü arayüzden servise uçtan uca hayata geçirecek birini mi arıyorsunuz, yoksa sadece merhaba mı demek istiyorsunuz? Yazın.',
  'contact.info.title': 'İletişim bilgileri',
  'contact.info.email': 'e-posta',
  'contact.info.linkedin': 'profesyonel profil',
  'contact.info.github': 'kod depolarım',
  'contact.form.name': 'İsim',
  'contact.form.email': 'E-posta',
  'contact.form.message': 'Mesaj',
  'contact.form.submit': 'Gönder',
  'contact.form.sending': 'Gönderiliyor...',
  'contact.field.name.required': 'İsim boş bırakılamaz.',
  'contact.field.email.required': 'E-posta boş bırakılamaz.',
  'contact.field.email.invalid': 'Geçerli bir e-posta adresi girin, ör. ad@ornek.com.',
  'contact.field.message.required': 'Mesaj boş bırakılamaz.',
  'contact.form.success': 'Mesajınız iletildi, teşekkürler.',
  // {email} ve {status} calisma aninda doldurulan yer tutuculardir
  'contact.error.timeout':
    'Gönderim 15 saniyede tamamlanmadı. Bağlantınız yavaş olabilir — tekrar deneyin veya {email} adresine yazın.',
  'contact.error.offline':
    'İnternet bağlantısı yok gibi görünüyor. Bağlandığınızda “Gönder”e tekrar basın.',
  'contact.error.invalid':
    'Form alanlarından biri kabul edilmedi. E-posta adresinizi kontrol edip tekrar deneyin.',
  'contact.error.rateLimit':
    'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin veya {email} adresine yazın.',
  'contact.error.server':
    'Form servisi şu an yanıt vermiyor (hata {status}). Biraz sonra tekrar deneyin veya {email} adresine yazın.',
  'contact.error.http':
    'Mesaj gönderilemedi (hata {status}). {email} adresinden bana ulaşabilirsiniz.',
  'contact.error.network':
    'Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin veya {email} adresine yazın.',

  // ---------- footer ----------
  'footer.copyright': '© {year} Mete Uçar',
  'footer.aria': 'Footer navigasyon',

  // ---------- 404 ----------
  'notfound.code': '404',
  'notfound.title': 'Bu sayfa yok.',
  'notfound.text':
    'Adres yanlış yazılmış ya da sayfa taşınmış olabilir. Aşağıdan ana sayfaya dönebilir veya doğrudan yazabilirsiniz.',
  'notfound.home': 'Ana sayfaya dön',
  'notfound.contact': 'İletişime geç',
} as const;

export type UIKey = keyof typeof tr;

const en: Record<UIKey, string> = {
  // ---------- meta ----------
  'meta.title': 'Mete Uçar — Full-stack Engineer',
  'meta.description':
    'Mete Uçar — Full-stack Engineer with 3 years of experience delivering enterprise insurance platforms end to end, from interface to services. React, TypeScript, Java, Spring Boot and AI-assisted development.',
  'meta.404.title': 'Page not found — Mete Uçar',
  'meta.404.description':
    "The page you're looking for doesn't exist. Head back home or get in touch directly.",

  // ---------- erisilebilirlik ----------
  'a11y.skipLink': 'Skip to content',

  // ---------- nav ----------
  'nav.about': 'About',
  'nav.work': 'What I do',
  'nav.projects': 'Projects',
  'nav.writing': 'Writing',
  'nav.offTheClock': 'Off the clock',
  'nav.contact': 'Contact',
  'nav.aria.main': 'Main navigation',
  'nav.aria.mobile': 'Mobile navigation',
  'nav.aria.theme': 'Toggle theme',
  'nav.aria.menuOpen': 'Open menu',
  'nav.aria.menuClose': 'Close menu',
  'nav.aria.language': 'Change language',

  // ---------- hero ----------
  'hero.line1': 'I turn complex',
  'hero.line2': 'business rules into',
  'hero.line3': 'systems you can trust.',
  'hero.sub':
    "At 32Bit I build Allianz Turkey's bancassurance and agent campaign platforms end to end: interfaces in React and TypeScript, services in Java and Spring Boot.",
  'hero.cta.primary': 'Get in touch',
  'hero.byline.role': 'Full-stack engineer',
  'hero.cv.label': 'Download CV (PDF)',
  'hero.photo.alt': 'Mete Uçar',

  // ---------- arac kutusu (Hakkimda altinda) ----------
  'about.toolbox.label': 'Toolbox',
  'stack.core.label': 'Core',
  'stack.forms.label': 'Form & validation',
  'stack.ui.label': 'UI',
  'stack.backend.label': 'Backend',

  // ---------- hakkimda ----------
  'about.title': 'About',
  'about.p1':
    "I've been building enterprise-grade software for 3 years. Since September 2023 I've been at 32Bit, working on Allianz Turkey's bancassurance commission management and agent campaign platforms. I work in a forward-deployed way: I learn the client's domain and business rules, then deliver end to end, from the interface to the services behind it. I focus on clean, maintainable code a team can comfortably take over.",
  'about.p2':
    'The React Hook Form + Zod form layer I built became the team standard, and I write the REST services behind the reporting and campaign modules in Java and Spring Boot. What drives me is building simple, predictable solutions in systems where the cost of a mistake is high.',
  'about.facts.company.label': 'company',
  'about.facts.company.value': '32Bit · Sep 2023 – present',
  'about.facts.field.label': 'field',
  'about.facts.field.value': 'Enterprise insurance platforms (Allianz Turkey)',
  'about.facts.location.label': 'location',
  'about.facts.location.value': 'İstanbul, Türkiye · Remote',
  'about.facts.education.label': 'education',
  'about.facts.education.value': 'Sakarya University · Computer Engineering',

  // ---------- ne yapiyorum ----------
  'work.title': 'What I do',
  // entegrasyon diyagrami (WhatIDo ustu); teknoloji adlari da burada ki
  // bilesende metin hardcode edilmesin
  'flow.aria':
    'Product flow: a React and MUI interface connects through an Axios service layer, authenticated with CAS SSO, to Spring Boot REST services and on to reporting and campaign data. Everything is deployed with Docker and nginx.',
  'flow.ui.kicker': 'Interface',
  'flow.ui.title': 'React + MUI',
  'flow.service.kicker': 'Service layer',
  'flow.service.title': 'Axios',
  'flow.service.note': 'CAS SSO',
  'flow.api.kicker': 'Backend',
  'flow.api.title': 'Spring Boot REST',
  'flow.data.kicker': 'Data',
  'flow.data.title': 'Reporting / campaign data',
  'flow.deploy.kicker': 'Deployment',
  'flow.deploy.title': 'Docker / nginx',
  'flow.step.0': 'Render',
  'flow.step.1': 'Authentication',
  'flow.step.2': 'REST call',
  'flow.step.3': 'Query',
  'flow.hint': 'Hover or tap a layer to see what I did there.',
  'flow.hint.touch': 'Tap a layer to see what I did there.',
  'flow.close': 'Close',
  'flow.detail.0':
    'I built the React / TypeScript / MUI architecture for the commission and campaign screens. The React Hook Form + Zod form layer became the team standard.',
  'flow.detail.1':
    'CAS single sign-on integration; centralized authentication, error handling and request lifecycle with Axios interceptors',
  'flow.detail.2':
    'Spring Boot REST services for reporting and campaign data, built to enterprise security standards',
  'flow.detail.3':
    'Server-side pagination, filtering and sorting, so large commission datasets stay fast to browse.',
  'flow.detail.4': 'Support for Docker / nginx deployment',
  'work.card1.file': 'bancassurance platform',
  'work.card1.title': 'Business-rule-heavy commission interfaces',
  'work.card1.desc':
    "I built the frontend of Allianz Turkey's commission management system from the ground up: the React/TypeScript/MUI architecture and a React Hook Form + Zod form layer that became the team standard. I developed rule-heavy screens such as commission sharing with auto-normalizing percentage distribution across participants, and a weighted performance-period scoring slider.",
  'work.card2.file': 'data grids',
  'work.card2.title': 'A grid layer for large datasets',
  'work.card2.desc':
    'I built the data-grid layer on Material React Table with server-side pagination, filtering and sorting, so large commission datasets stay fast to browse.',
  'work.card3.file': 'campaign management',
  'work.card3.title': 'Agent targets and performance tracking',
  'work.card3.desc':
    "I'm developing the campaign target and achievement modules with a dual-ring gauge visualization and tier-based (barem) calculations that mirror business rules exactly. I built the AgentBar performance summary with CSS container queries — a dual compact/wide layout with full i18n support.",
  'work.card4.file': 'service layer',
  'work.card4.title': 'Authentication, APIs and backend',
  'work.card4.desc':
    'I integrated CAS single sign-on and designed a service layer with Axios interceptors for centralized authentication, error handling and request lifecycle. I write Spring Boot REST services for reporting and campaign data in line with enterprise security standards, and support Docker/nginx deployment.',
  'work.card5.file': 'AI-assisted development',
  'work.card5.title': "The team's AI development workflow",
  'work.card5.desc':
    "I set up the team's AI-assisted development workflow: a structured knowledge base and a conventions file. I introduced it through internal sessions on Claude Code and MCP.",

  // ---------- projeler ----------
  'projects.title': 'Projects',
  'projects.intro':
    'Projects I built end to end, on my own — outside my day job. Real links, real code.',
  'projects.empty.text': 'No projects on show right now. New ones are on the way — in the meantime,',
  'projects.empty.link': 'reach out directly',
  'projects.preview.placeholder': '[ screenshot ]',
  'projects.link.demo': 'Demo',
  'projects.link.repo': 'Repo',

  // ---------- yazilar ----------
  'writing.title': 'Writing',
  'writing.all': 'See all on Medium',
  'writing.topics': 'Topics',
  'writing.empty.text': 'No posts here yet. New ones go up',
  'writing.empty.link': 'on my Medium',
  'writing.empty.suffix': '.',

  // ---------- mesai disinda ----------
  'off.title': 'Off the clock',
  'off.intro': 'How I spend my time when I step away from the screen',
  'off.photo.fishing.alt': 'Night fishing',
  'off.photo.hiking.alt': 'On a mountain hike',
  'off.photo.paddleboard.alt': 'Paddleboarding at sea',
  'off.photo.fishing.caption': 'Fishing & coastline',
  'off.photo.hiking.caption': 'Mountain hikes & summits',
  'off.photo.paddleboard.caption': 'Sea & water sports',

  // ---------- iletisim ----------
  'contact.title': "Let's work together",
  'contact.intro':
    'Whether you need someone to take an enterprise-scale product from interface to services, or just want to say hello, drop me a line.',
  'contact.info.title': 'Contact info',
  'contact.info.email': 'email',
  'contact.info.linkedin': 'professional profile',
  'contact.info.github': 'code repos',
  'contact.form.name': 'Name',
  'contact.form.email': 'Email',
  'contact.form.message': 'Message',
  'contact.form.submit': 'Send',
  'contact.form.sending': 'Sending...',
  'contact.field.name.required': 'Name is required.',
  'contact.field.email.required': 'Email is required.',
  'contact.field.email.invalid': 'Enter a valid email address, e.g. name@example.com.',
  'contact.field.message.required': 'Message is required.',
  'contact.form.success': 'Your message has been sent — thank you.',
  'contact.error.timeout':
    "The request didn't finish within 15 seconds. Your connection may be slow — try again or email {email}.",
  'contact.error.offline':
    'You appear to be offline. Once you reconnect, hit "Send" again.',
  'contact.error.invalid':
    'One of the form fields was rejected. Check your email address and try again.',
  'contact.error.rateLimit':
    'Too many attempts. Try again in a few minutes or email {email}.',
  'contact.error.server':
    "The form service isn't responding right now (error {status}). Try again shortly or email {email}.",
  'contact.error.http':
    "Couldn't send your message (error {status}). You can reach me at {email}.",
  'contact.error.network':
    "Couldn't reach the server. Check your connection and try again, or email {email}.",

  // ---------- footer ----------
  'footer.copyright': '© {year} Mete Uçar',
  'footer.aria': 'Footer navigation',

  // ---------- 404 ----------
  'notfound.code': '404',
  'notfound.title': "This page doesn't exist.",
  'notfound.text':
    'The address may be mistyped, or the page may have moved. Head back home below, or reach out directly.',
  'notfound.home': 'Back to home',
  'notfound.contact': 'Get in touch',
};

export const ui = { tr, en } as const;

/** Sozlukten metin okur. Anahtar o dilde yoksa varsayilan dile duser. */
export function t(key: UIKey, lang: Lang): string {
  return ui[lang]?.[key] ?? ui[defaultLang][key];
}

/** Bilinmeyen bir degeri gecerli bir dil koduna indirger. */
export function toLang(value: string | undefined | null): Lang {
  return value && value in ui ? (value as Lang) : defaultLang;
}

/**
 * URL'den aktif dili cikarir. prefixDefaultLocale:false oldugu icin
 * "/" ve "/404" -> tr, "/en/..." -> en.
 */
export function getLangFromUrl(url: URL): Lang {
  return toLang(url.pathname.split('/')[1]);
}

/**
 * Yolu dil onekinden arindirir: "/en/foo" -> "foo", "/" -> "".
 * getRelativeLocaleUrl / getAbsoluteLocaleUrl'e verilecek yol budur.
 */
export function stripLangFromPath(url: URL): string {
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts[0] && parts[0] in ui) parts.shift();
  return parts.join('/');
}

/** Icerik koleksiyonlarindaki { tr, en } alanlarindan aktif dildekini secer. */
export function pick<T>(field: Record<Lang, T>, lang: Lang): T {
  return field[lang] ?? field[defaultLang];
}

/** "{email}" gibi yer tutuculari doldurur. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match
  );
}
