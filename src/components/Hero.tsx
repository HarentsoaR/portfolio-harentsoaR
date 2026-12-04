'use client';

import dynamic from 'next/dynamic';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';

const HeroScene = dynamic(() => import('@/components/three/HeroScene'), {
  ssr: false,
});

const lineEase = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const t = useTranslations('Hero');
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const sceneProgress = useRef(0);

  // Scroll drives the strata separation: 0 = assembled monolith,
  // 1 = fully unstacked as the hero hands over to About.
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    sceneProgress.current = value;
  });

  const stats = [
    { value: '3+', label: t('statYears') },
    { value: '11', label: t('statProjects') },
    { value: '20+', label: t('statStack') },
  ];

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden pt-24 pb-8 md:pt-24"
    >
      {/* Ambient light */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="glow-orb left-[-10%] top-[10%] h-[34rem] w-[34rem] bg-accent/10 md:bg-accent/20" />
        <div className="glow-orb right-[-8%] top-[30%] h-[30rem] w-[30rem] bg-accent-soft/10 md:bg-accent-soft/10" />
        <div className="absolute inset-0 grid-lines opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,var(--bg)_18%,transparent_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>

      {/* WebGL scene — desktop only: the monolith needs a wide stage,
          below lg it would crowd the headline. */}
      <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[44%] opacity-75 xl:block">
        <HeroScene reduced={Boolean(reduced)} progressRef={sceneProgress} />
      </div>

      {/* Readability veil above the scene */}
      <div
        className="pointer-events-none absolute inset-0 -z-[5] hidden xl:block"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, var(--bg) 0%, rgb(var(--bg-rgb) / 0.92) 28%, rgb(var(--bg-rgb) / 0.45) 56%, rgb(var(--bg-rgb) / 0.05) 82%, transparent 100%)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-48 bg-gradient-to-t from-bg via-bg/60 to-transparent" aria-hidden="true" />

      {/* CSS fallback orb on small screens */}
      <div className="pointer-events-none absolute right-[-20%] top-24 -z-10 h-72 w-72 xl:hidden" aria-hidden="true">
        <div className="animate-pulse-glow h-full w-full rounded-full bg-gradient-primary opacity-40 blur-3xl" />
      </div>

      <div className="container-shell relative">
        <p className="eyebrow mb-5 flex items-center gap-3 text-[0.6rem] tracking-[0.2em] sm:text-[0.72rem] sm:tracking-[0.28em]">
          <span className="h-px w-10 bg-gradient-primary" />
          {t('eyebrow')}
        </p>

        <h1 id="hero-title" className="display-xl max-w-5xl uppercase">
          {[t('headline1'), t('headline2'), t('headline3')].map((line, index) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className={`block ${index === 2 ? 'text-gradient' : 'text-ink'}`}
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{
                  duration: reduced ? 0 : 1,
                  delay: reduced ? 0 : 0.12 + index * 0.1,
                  ease: lineEase,
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.5, ease: lineEase }}
          className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg"
        >
          {t('tagline')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.62, ease: lineEase }}
          className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-4"
        >
          <a
            href="#projects"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3.5 font-display text-sm font-medium text-ink-deep shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:px-7 sm:py-4"
          >
            {t('ctaProjects')}
            <FiArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full glass px-6 py-3.5 font-display text-sm font-medium text-ink transition-colors duration-300 hover:border-accent/60 sm:px-7 sm:py-4"
          >
            {t('ctaContact')}
            <FiArrowUpRight className="h-4 w-4" />
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.78, ease: lineEase }}
          className="mt-7 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-5 sm:mt-8 sm:gap-8"
        >
          <div className="grid w-full grid-cols-3 gap-4 sm:flex sm:w-auto sm:flex-wrap sm:gap-10">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-bold tracking-tight text-ink md:text-4xl">
                  {stat.value}
                </p>
                <p className="eyebrow mt-2 text-[0.55rem] leading-tight sm:text-[0.62rem]">{stat.label}</p>
              </div>
            ))}
          </div>

          <a
            href="#about"
            className="group ml-auto inline-flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink sm:text-xs sm:tracking-[0.24em]"
          >
            {t('scroll')}
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition-colors group-hover:border-accent/60">
              <FiArrowDown className="h-4 w-4 animate-bounce" />
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
