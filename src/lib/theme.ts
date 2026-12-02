// Tarayici cubugunun rengi (<meta name="theme-color">). CSS degiskeni burada
// okunamaz: meta, stil dosyasi yuklenmeden once head'deki inline script'te
// yazilir. Degerler tokens.css'teki --paper ile ayni olmali; `npm run tokens`
// ikisinin eslestigini denetler.
export type Theme = 'dark' | 'light';

export const THEME_COLOR: Record<Theme, string> = {
  dark: '#0C0D0D',
  light: '#F2F3F1',
};
