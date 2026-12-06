'use client';

import dynamic from 'next/dynamic';
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/theme/ThemeProvider';
import { COSMIC_DARK, COSMIC_LIGHT } from './cosmicPalette';
import { DEFAULT_SECTION_ANCHORS } from './sectionAnchors';
import type { SectionAnchors } from './sectionAnchors';

const CosmicCanvas = dynamic(() => import('./CosmicCanvas'), { ssr: false });

/** The 3D journey lives from the hero until the Skills chapter opens. */
const JOURNEY_END_SELECTOR = '#skills';
/** Static frame used when the visitor asks for reduced motion.
 *  0.3 lands in the middle of About, where the shell is fully assembled. */
const REDUCED_PROGRESS = 0.3;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

type PresenceKey = [progress: number, opacity: number];

/* The journey is measured against the distance between the top of the page
 * and the moment Skills takes over:
 *   hero    0.00 – 0.10
 *   about   0.10 – 0.50
 *   story   0.50 – 0.82
 *   career  0.82 – 1.00 (the nucleus dissolves before Skills)
 * Light renders the core as a pale engraving, dark as a lit object, so the
 * quiet chapters sit lower in daylight to keep every glyph readable. */
const PRESENCE_LIGHT: PresenceKey[] = [
  [0, 0.95],
  [0.06, 0.78],
  [0.12, 0.62],
  [0.3, 0.5],
  [0.48, 0.5],
  [0.53, 0.2],
  [0.6, 0.3],
  [0.7, 0.5],
  [0.78, 0.52],
  [0.86, 0.46],
  [0.92, 0.2],
  [0.96, 0.05],
  [1, 0],
];

const PRESENCE_DARK: PresenceKey[] = [
  [0, 0.96],
  [0.06, 0.84],
  [0.12, 0.7],
  [0.3, 0.58],
  [0.48, 0.6],
  [0.53, 0.28],
  [0.6, 0.42],
  [0.7, 0.64],
  [0.78, 0.66],
  [0.86, 0.56],
  [0.92, 0.26],
  [0.96, 0.06],
  [1, 0],
];

function sceneOpacity(p: number, light: boolean) {
  const keys = light ? PRESENCE_LIGHT : PRESENCE_DARK;
  let index = 0;
  while (index < keys.length - 2 && p > keys[index + 1][0]) {
    index += 1;
  }
  const [fromAt, fromValue] = keys[index];
  const [toAt, toValue] = keys[index + 1];
  const span = Math.max(0.0001, toAt - fromAt);
  const local = clamp((p - fromAt) / span, 0, 1);
  const eased = local * local * (3 - 2 * local);
  return clamp(fromValue + (toValue - fromValue) * eased, 0, 1);
}

export function CosmicJourney() {
  const { resolvedTheme } = useTheme();
  const reduced = Boolean(useReducedMotion());
  const light = resolvedTheme === 'light';

  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [lowQuality, setLowQuality] = useState(false);
  // Phones give the editorial text the whole column: the scene stays present
  // but recedes to a watermark behind it.
  const presenceScale = lowQuality ? 0.5 : 1;
  const [running, setRunning] = useState(true);

  const layerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const endRef = useRef(1);
  const runningRef = useRef(true);
  const sectionsRef = useRef<SectionAnchors>({ ...DEFAULT_SECTION_ANCHORS });

  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (value) =>
    clamp(value / Math.max(1, endRef.current), 0, 1),
  );
  const smoothProgress = useSpring(progress, {
    stiffness: 220,
    damping: 34,
    mass: 0.25,
  });
  const tracked = reduced ? progress : smoothProgress;

  useEffect(() => {
    const measure = () => {
      const anchor = document.querySelector<HTMLElement>(JOURNEY_END_SELECTOR);
      const fallback = document.documentElement.scrollHeight - window.innerHeight;
      const measured = anchor
        ? anchor.getBoundingClientRect().top + window.scrollY - window.innerHeight
        : fallback;
      const end = Math.max(window.innerHeight, measured, 1);
      endRef.current = end;

      // The sculpture changes state at the real chapter boundaries, so its
      // silhouette always matches the section the reader is looking at.
      const fraction = (selector: string, fallbackValue: number) => {
        const node = document.querySelector<HTMLElement>(selector);
        if (!node) return fallbackValue;
        const top = node.getBoundingClientRect().top + window.scrollY;
        return clamp(top / end, 0, 1);
      };
      // Career is the last chapter: it should take over as soon as its opening
      // scrolls into view, i.e. one viewport before its top reaches the rail.
      const entry = (selector: string, fallbackValue: number) => {
        const node = document.querySelector<HTMLElement>(selector);
        if (!node) return fallbackValue;
        const top = node.getBoundingClientRect().top + window.scrollY;
        return clamp((top - window.innerHeight) / end, 0, 1);
      };
      sectionsRef.current = {
        about: fraction('#about', DEFAULT_SECTION_ANCHORS.about),
        story: fraction('#story', DEFAULT_SECTION_ANCHORS.story),
        career: entry('#career', DEFAULT_SECTION_ANCHORS.career),
      };
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const sync = () => setLowQuality(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      setWebgl(
        Boolean(
          window.WebGLRenderingContext &&
            (canvas.getContext('webgl2') || canvas.getContext('webgl')),
        ),
      );
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    if (!reduced) return;
    progressRef.current = REDUCED_PROGRESS;
    if (layerRef.current) {
      const value = clamp(window.scrollY / Math.max(1, endRef.current), 0, 1);
      layerRef.current.style.opacity =
        value < 0.9
          ? String(sceneOpacity(REDUCED_PROGRESS, light) * presenceScale * 0.9)
          : '0';
    }
  }, [reduced, light, presenceScale]);

  // Landing mid-page (refresh, deep link) must paint the scene at the right
  // strength before the first scroll event ever fires.
  useEffect(() => {
    if (reduced) return;
    const value = clamp(window.scrollY / Math.max(1, endRef.current), 0, 1);
    progressRef.current = value;
    const opacity = sceneOpacity(value, light) * presenceScale;
    if (layerRef.current) layerRef.current.style.opacity = String(opacity);
    const shouldRun = value < 0.999 && opacity > 0.01;
    runningRef.current = shouldRun;
    setRunning(shouldRun);
  }, [light, reduced, presenceScale]);

  useMotionValueEvent(tracked, 'change', (value) => {
    if (reduced) {
      // No animation at all: the frame stays fixed, but it still leaves the
      // page before Projects takes over.
      progressRef.current = REDUCED_PROGRESS;
      if (layerRef.current) {
        layerRef.current.style.opacity =
          value < 0.9 ? String(sceneOpacity(REDUCED_PROGRESS, light) * presenceScale * 0.9) : '0';
      }
      return;
    }
    progressRef.current = value;
    const opacity = sceneOpacity(value, light) * presenceScale;
    if (layerRef.current) layerRef.current.style.opacity = String(opacity);

    const shouldRun = value < 0.999 && opacity > 0.01;
    if (shouldRun !== runningRef.current) {
      runningRef.current = shouldRun;
      setRunning(shouldRun);
    }
  });

  const palette = light ? COSMIC_LIGHT : COSMIC_DARK;
  const showScene = webgl === true;

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ opacity: reduced ? sceneOpacity(REDUCED_PROGRESS, light) * 0.9 : 0.96 }}
    >
      {/* Warm halo behind the core — cheap, theme-aware, no extra draw calls. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(52% 58% at 69% 50%, rgb(var(--accent-rgb) / 0.14) 0%, rgb(var(--accent-rgb) / 0.05) 42%, transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(46% 54% at 68% 52%, rgb(var(--bg-rgb) / 0.9) 0%, transparent 46%)',
        }}
      />

      {showScene ? (
        <CosmicCanvas
          key={reduced ? `static-${resolvedTheme}` : 'cosmic'}
          palette={palette}
          progressRef={progressRef}
          sectionsRef={sectionsRef}
          reduced={reduced}
          lowQuality={lowQuality}
          running={running}
        />
      ) : null}

      {/* Readability veil — protects the editorial column, reveals the core. */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            'radial-gradient(118% 92% at 10% 42%, rgb(var(--bg-rgb) / 0.9) 0%, rgb(var(--bg-rgb) / 0.62) 30%, rgb(var(--bg-rgb) / 0.2) 52%, transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgb(var(--bg-rgb) / 0.82) 0%, rgb(var(--bg-rgb) / 0.58) 34%, rgb(var(--bg-rgb) / 0.7) 62%, rgb(var(--bg-rgb) / 0.88) 100%)',
        }}
      />
    </div>
  );
}
