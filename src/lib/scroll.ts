// Tek scroll dongusu: sayfada tek bir passive 'scroll' dinleyicisi ve kare
// basina en fazla bir requestAnimationFrame. Header kenarligi, aktif nav linki
// ve (CSS scroll-timeline yoksa) ilerleme cubugu ayni karede, ayni scrollY ile
// guncellenir; uc ayri dinleyici uc ayri rAF planlamaz.
//
// Modul her sayfada bir kez yuklenir (Vite import'lari tekillestirir), bu
// yuzden farkli <script>'lerden gelen aboneler ayni listeye eklenir.

type ScrollHandler = (scrollY: number) => void;

const handlers: ScrollHandler[] = [];
let scheduled = false;

function flush() {
  scheduled = false;
  const y = window.scrollY;
  for (const fn of handlers) fn(y);
}

document.addEventListener('scroll', () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(flush);
}, { passive: true });

/** Aboneyi ekler ve mevcut konumla hemen bir kez calistirir. */
export function onScroll(fn: ScrollHandler) {
  handlers.push(fn);
  fn(window.scrollY);
}
