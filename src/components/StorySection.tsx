'use client';

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { FiCode, FiPenTool, FiServer, FiSmartphone } from 'react-icons/fi';
import { Reveal } from '@/components/ui/Reveal';

const chapterEase = [0.22, 1, 0.36, 1] as const;

export function StorySection() {
  const t = useTranslations('Story');
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  });
  const progress = reduced ? scrollYProgress : smoothProgress;

  const ringRotate = useTransform(progress, [0, 1], [0, 220]);
  const ringScale = useTransform(progress, [0, 0.5, 1], [1, 1.06, 1]);
  const progressScale = useTransform(progress, [0, 1], [0.04, 1]);

  const panels = [
    {
      key: 'web',
      index: '01',
      icon: FiCode,
      title: t('webTitle'),
      text: t('webText'),
      tags: ['Next.js', 'React', 'Tailwind'],
    },
    {
      key: 'mobile',
      index: '02',
      icon: FiSmartphone,
      title: t('mobileTitle'),
      text: t('mobileText'),
      tags: ['React Native', 'Swift', 'Kotlin'],
    },
    {
      key: 'backend',
      index: '03',
      icon: FiServer,
      title: t('backendTitle'),
      text: t('backendText'),
      tags: ['NestJS', 'Spring Boot', 'PostgreSQL'],
    },
    {
      key: 'design',
      index: '04',
      icon: FiPenTool,
      title: t('designTitle'),
      text: t('designText'),
      tags: ['Figma', 'Design System', 'UX'],
    },
  ];

  useMotionValueEvent(progress, 'change', (value) => {
    const next = Math.min(
      panels.length - 1,
      Math.max(0, Math.round(value * (panels.length - 1))),
    );
    setActive((current) => (current === next ? current : next));
  });

  const ActiveIcon = panels[active].icon;

  return (
    <section
      id="story"
      aria-label={t('title')}
      className="relative"
    >
      {/* Desktop: pinned narrative */}
      <div ref={ref} className="relative hidden h-[420vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="absolute inset-0 grid-lines opacity-30" />
            <div className="glow-orb left-[8%] top-1/4 h-80 w-80 bg-accent/15" />
            <div className="glow-orb bottom-0 right-[12%] h-96 w-96 bg-accent/10" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--bg)_88%)]" />
          </div>

          <div className="container-shell grid w-full grid-cols-[0.9fr_1.1fr] items-center gap-20">
            {/* Visual */}
            <div className="relative flex items-center justify-center">
              <motion.div
                style={reduced ? undefined : { rotate: ringRotate, scale: ringScale }}
                className="relative flex h-[26rem] w-[26rem] items-center justify-center rounded-full border border-line"
              >
                <div className="absolute inset-6 rounded-full border border-accent/25" />
                <div className="absolute inset-16 rounded-full border border-accent-soft/20" />
                <div
                  className="absolute inset-0 rounded-full opacity-70 blur-2xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(var(--accent-rgb) / 0.26), transparent 65%)',
                  }}
                />
                <div className="absolute -inset-4 rounded-full border border-dashed border-accent/20" />
                <div className="relative flex h-40 w-40 flex-col items-center justify-center gap-3 rounded-[2rem] glass shadow-glow">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={panels[active].key}
                      initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.85, rotate: 8 }}
                      transition={{ duration: reduced ? 0 : 0.4, ease: chapterEase }}
                      className="flex flex-col items-center gap-3"
                    >
                      <ActiveIcon className="h-10 w-10 text-accent-soft" />
                      <span className="font-mono text-xs tracking-[0.28em] text-muted">
                        {panels[active].index} / 04
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Orbiting tags */}
                {panels[active].tags.map((tag, index) => {
                  const angle = (index / panels[active].tags.length) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <motion.span
                      key={tag}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 + index * 0.08, duration: 0.4 }}
                      className="absolute rounded-full glass px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-ink"
                      style={{
                        left: `calc(50% + ${Math.cos(angle) * 47}% - 2.5rem)`,
                        top: `calc(50% + ${Math.sin(angle) * 47}% - 1rem)`,
                      }}
                    >
                      {tag}
                    </motion.span>
                  );
                })}
              </motion.div>
            </div>

            {/* Text */}
            <div className="relative min-h-[22rem]">
              <p className="eyebrow mb-6 flex items-center gap-3 text-accent-soft">
                <span className="h-px w-8 bg-gradient-primary" />
                {t('eyebrow')}
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={panels[active].key}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: reduced ? 0 : 0.5, ease: chapterEase }}
                >
                  <h2 id="story-title" className="display-md max-w-xl">
                    {panels[active].title}
                  </h2>
                  <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted">
                    {panels[active].text}
                  </p>
                  <p className="mt-10 font-display text-sm text-muted">
                    <span className="text-gradient-primary font-semibold">{panels[active].index}</span>
                    <span className="mx-2 text-muted/40">/</span>04
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Progress rail */}
              <div className="absolute -bottom-6 left-0 h-px w-full max-w-sm overflow-hidden bg-line">
                <motion.div
                  style={{ scaleX: progressScale }}
                  className="h-full origin-left bg-gradient-primary"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: stacked chapters */}
      <div className="container-shell section-pad lg:hidden">
        <Reveal>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-primary" />
            {t('eyebrow')}
          </p>
          <h2 id="story-title-mobile" className="display-md">
            {t('title')}
          </h2>
        </Reveal>

        <div className="mt-12 space-y-5">
          {panels.map((panel, index) => {
            const Icon = panel.icon;
            return (
              <Reveal key={panel.key} delay={index * 0.05}>
                <article className="border-animated card-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-bg/50 text-accent-soft">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs tracking-[0.28em] text-muted">
                      {panel.index} / 04
                    </span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-semibold">{panel.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{panel.text}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {panel.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
