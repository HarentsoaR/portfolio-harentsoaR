import type Lenis from 'lenis';

let instance: Lenis | null = null;

export function registerLenis(lenis: Lenis | null) {
  instance = lenis;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function scrollWindowTo(top: number, duration = 1.05) {
  if (instance) {
    instance.scrollTo(top, { duration });
    return;
  }
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function scrollToSection(id: string, offset = -96) {
  const element = document.getElementById(id);
  if (!element) return;

  if (instance) {
    instance.scrollTo(element, { offset, duration: 1.15 });
    return;
  }

  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function stopScroll() {
  instance?.stop();
}

export function startScroll() {
  instance?.start();
}
