'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';

const BLOB_SIZE = 600;

/**
 * Ambient cursor light, in the spirit of d13.digital:
 * a single 600px circle, heavily blurred (110px), tinted with the accent
 * color, that trails the mouse with a smooth lerp. The blur dissolves the
 * circular edge so it reads as ambient light, not a visible disc.
 * - Theme-aware intensity via --glow-alpha (globals.css, per theme)
 * - Sits above section decorations but below content and header
 * - Disabled on touch devices and for prefers-reduced-motion
 */
export function CursorGlow() {
  const blobRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let raf = 0;
    const half = BLOB_SIZE / 2;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight * 0.3;
    let x = targetX;
    let y = targetY;
    let opacity = 0;
    let targetOpacity = 0;

    const onMouseMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      targetOpacity = 1;
    };

    const onMouseLeave = () => {
      targetOpacity = 0;
    };

    const tick = () => {
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      opacity += (targetOpacity - opacity) * 0.06;

      const blob = blobRef.current;
      if (blob) {
        blob.style.transform = `translate3d(${(x - half).toFixed(1)}px, ${(y - half).toFixed(1)}px, 0)`;
        blob.style.opacity = opacity.toFixed(3);
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [reduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden md:block"
    >
      <div
        ref={blobRef}
        className="absolute left-0 top-0 rounded-full blur-[110px] will-change-transform"
        style={
          {
            width: BLOB_SIZE,
            height: BLOB_SIZE,
            backgroundColor: 'rgb(var(--accent-rgb) / var(--glow-alpha))',
            opacity: 0,
          } as CSSProperties
        }
      />
    </div>
  );
}
