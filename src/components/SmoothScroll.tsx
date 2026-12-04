'use client';

import Lenis from 'lenis';
import { useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import { registerLenis } from '@/lib/scroll';

export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 1,
      touchMultiplier: 1.35,
      smoothWheel: true,
    });

    registerLenis(lenis);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]');
      if (!anchor) return;

      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;

      const id = hash.slice(1);
      const element = document.getElementById(id);
      if (!element) return;

      event.preventDefault();
      // Lenis already honours CSS scroll-padding-top. Adding -96 here
      // double-counted the header and landed ~200px above the section.
      lenis.scrollTo(element, { offset: 0, duration: 1.15 });
      window.history.replaceState(null, '', hash);
    };

    document.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('click', onClick);
      registerLenis(null);
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}
