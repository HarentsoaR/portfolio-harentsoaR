'use client';

import Image from 'next/image';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { FaBriefcase, FaEnvelope, FaGraduationCap, FaMapMarkerAlt } from 'react-icons/fa';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';
import { Reveal } from '@/components/ui/Reveal';
import { scrollWindowTo } from '@/lib/scroll';

const lineEase = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Words light up one after another when the paragraph reaches the     */
/* viewport — reads as a typeset reveal rather than a scroll scrub.    */
/* ------------------------------------------------------------------ */

function ScrubParagraph({
  text,
  className,
  reduced,
}: {
  text: string;
  className?: string;
  reduced: boolean;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const words = text.split(' ');

  // Render the same word-by-word DOM in every mode. Branching on
  // `useReducedMotion` here produced a text-node mismatch during
  // hydration (React #418); reduced motion only changes the timing.
  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="mr-[0.3em] inline-block"
          initial={{ opacity: 0.18 }}
          animate={{ opacity: inView || reduced ? 1 : 0.18 }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 0.5, delay: index * 0.014, ease: lineEase }
          }
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.3,
      ease: lineEase,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="font-mono text-[0.6rem] tracking-[0.14em] text-accent-soft">
      {display}%
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Editorial portrait triptych — three crops of the same frame,         */
/* treated as a printed contact strip rather than a rounded card.       */
/* ------------------------------------------------------------------ */

function PortraitTriptych({ reduced }: { reduced: boolean }) {
  const t = useTranslations('About');
  const profile = useTranslations('ProfileSection');

  const slices = [
    { flex: '0.8 1 0%', position: '22% 18%', offset: 18 },
    { flex: '1.3 1 0%', position: '46% 8%', offset: 0 },
    { flex: '0.9 1 0%', position: '82% 74%', offset: 30 },
  ];

  return (
    <div className="relative">
      <div className="relative flex h-[clamp(21rem,50vh,31rem)] gap-1.5">
        {slices.map((slice, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: slice.offset + 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.08 * index, ease: lineEase }}
            className="relative min-w-0 overflow-hidden rounded-[1.1rem] border border-line bg-surface"
            style={{ flex: slice.flex }}
          >
            <Image
              src="/usages/pfp.jpg"
              alt={index === 1 ? 'Harentsoa Randriamaholimanana' : ''}
              fill
              sizes="(min-width: 1024px) 180px, 40vw"
              className="object-cover grayscale contrast-125 dark:brightness-[0.72]"
              style={{ objectPosition: slice.position }}
            />
            <div className="absolute inset-0 bg-accent/25 mix-blend-color" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/75 via-transparent to-transparent" />
            <div className="noise absolute inset-0" />
          </motion.div>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold text-ink">
            Harentsoa Randriamaholimanana
          </p>
          <p className="mt-1 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-muted">
            {t('photoCaption')}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 sm:shrink-0 sm:flex-col sm:items-end sm:gap-2">
          <span className="hidden font-mono text-[0.52rem] uppercase tracking-[0.18em] text-muted/70 sm:block">
            {t('photoLabel')}
          </span>
          <span className="flex items-center gap-1.5 text-[0.56rem] uppercase tracking-[0.16em] text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            {profile('personalInfo.availability')}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared chapter bodies                                               */
/* ------------------------------------------------------------------ */

function useInfo() {
  const profile = useTranslations('ProfileSection');
  return [
    {
      icon: FaGraduationCap,
      label: profile('personalInfo.degreeLabel'),
      value: profile('personalInfo.degree'),
    },
    {
      icon: FaMapMarkerAlt,
      label: profile('personalInfo.locationLabel'),
      value: profile('personalInfo.location'),
    },
    {
      icon: FaBriefcase,
      label: profile('personalInfo.availabilityLabel'),
      value: profile('personalInfo.availability'),
    },
    {
      icon: FaEnvelope,
      label: profile('personalInfo.emailLabel'),
      value: profile('personalInfo.email'),
    },
  ];
}

function BioStage({ reduced }: { reduced: boolean }) {
  const t = useTranslations('About');

  return (
    <div>
      <p className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-gradient-primary" />
        02 — {t('stepBio')}
      </p>
      <h3 className="display-md mt-5">{t('bioTitle')}</h3>
      <div className="mt-7 max-w-lg space-y-5 text-base leading-relaxed md:text-lg">
        <ScrubParagraph text={t('bio')} reduced={reduced} className="text-ink" />
        <ScrubParagraph text={t('bio2')} reduced={reduced} className="text-muted" />
      </div>
    </div>
  );
}

function ProfileStage() {
  const t = useTranslations('About');
  const info = useInfo();

  return (
    <div>
      <p className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-gradient-primary" />
        03 — {t('stepProfile')}
      </p>
      <h3 className="display-md mt-5">{t('profileTitle')}</h3>

      <dl className="mt-8 border-y border-line">
        {info.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="group flex items-center gap-4 border-b border-line py-4 last:border-b-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-accent-soft transition-colors group-hover:border-accent/40">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <dt className="w-28 shrink-0 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-muted md:w-32">
                {item.label}
              </dt>
              <dd className="min-w-0 break-words text-sm text-ink">{item.value}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function LanguagesStage({ reduced }: { reduced: boolean }) {
  const t = useTranslations('About');

  const languages = [
    { name: t('french'), level: 'B2', value: 82 },
    { name: t('english'), level: 'B2', value: 74 },
    { name: t('malagasy'), level: t('native'), value: 100 },
  ];

  return (
    <div>
      <p className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-gradient-primary" />
        04 — {t('stepLanguages')}
      </p>
      <h3 className="display-md mt-5">{t('languagesTitle')}</h3>

      <div className="mt-8 max-w-md space-y-6">
        {languages.map((language, index) => (
          <div key={language.name}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-ink">{language.name}</span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                  {language.level}
                </span>
                <Counter value={language.value} />
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${language.value}%` }}
                transition={{
                  duration: reduced ? 0 : 1.1,
                  delay: reduced ? 0 : 0.15 + index * 0.12,
                  ease: lineEase,
                }}
                className="h-full rounded-full bg-gradient-primary"
              />
            </div>
          </div>
        ))}
      </div>

      <a
        href="#contact"
        className="group mt-9 inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 font-display text-sm text-ink transition-colors hover:border-accent/60"
      >
        {t('cta')}
        <FiArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    </div>
  );
}

function StageRail({ stage }: { stage: number }) {
  const t = useTranslations('About');
  const steps = [t('stepIntro'), t('stepBio'), t('stepProfile'), t('stepLanguages')];

  const goToStage = (index: number) => {
    const pin = document.getElementById('about-pin');
    if (!pin) return;
    const top = pin.getBoundingClientRect().top + window.scrollY;
    const distance = pin.offsetHeight - window.innerHeight;
    const anchors = [0.03, 0.32, 0.56, 0.82];
    scrollWindowTo(top + distance * anchors[index], 1.05);
  };

  return (
    <nav aria-label={t('eyebrow')} className="mt-5 border-t border-line pt-4">
      <div className="flex items-center gap-5">
        <span className="hidden shrink-0 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-muted sm:block">
          {t('chapter')} 0{stage + 1} / 04
        </span>
        <div className="flex flex-1 gap-2">
          {steps.map((step, index) => {
            const isActive = stage === index;
            const isDone = index < stage;
            return (
              <button
                key={step}
                type="button"
                onClick={() => goToStage(index)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${t('chapter')} ${index + 1} — ${step}`}
                className="group flex-1 cursor-pointer text-left"
              >
                <span className="relative block h-px overflow-hidden bg-line">
                  <span
                    className={`absolute inset-0 origin-left bg-gradient-primary transition-transform duration-700 ${
                      isDone || isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </span>
                <span
                  className={`mt-2 block truncate font-mono text-[0.5rem] uppercase tracking-[0.14em] transition-colors sm:text-[0.56rem] sm:tracking-[0.18em] ${
                    isActive
                      ? 'text-ink'
                      : isDone
                        ? 'text-muted group-hover:text-ink'
                        : 'text-muted/50 group-hover:text-muted'
                  }`}
                >
                  <span className="text-accent-soft">0{index + 1}</span>{' '}
                  {step}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */

export function About() {
  const t = useTranslations('About');
  const reduced = Boolean(useReducedMotion());

  const pinRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const drive = reduced ? scrollYProgress : smooth;

  const photoY = useTransform(drive, [0, 1], [12, -12]);

  const [stage, setStage] = useState(0);
  useMotionValueEvent(drive, 'change', (value) => {
    const next = value < 0.25 ? 0 : value < 0.5 ? 1 : value < 0.76 ? 2 : 3;
    setStage((current) => (current === next ? current : next));
  });

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative"
    >
      {/* ------------------------------------------------------------ */}
      {/* Desktop: four pinned chapters                                */}
      {/* ------------------------------------------------------------ */}
      <div id="about-pin" ref={pinRef} className="relative hidden h-[410vh] lg:block">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute inset-0 grid-lines opacity-25" />
            <div className="glow-orb left-[-8%] top-1/3 h-[26rem] w-[26rem] bg-accent/10" />
            <div className="glow-orb bottom-[-14%] right-[6%] h-[30rem] w-[30rem] bg-accent-soft/10" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--bg)_88%)]" />
            <div className="noise absolute inset-0" />
          </div>

          <div className="container-shell flex h-full flex-col pb-6 pt-24">
            <div className="flex items-center justify-between gap-6 border-b border-line pb-4">
              <p className="eyebrow flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-primary" />
                {t('eyebrow')}
              </p>
              <div className="flex items-center gap-4">
                <div className="hidden h-px w-24 overflow-hidden bg-line sm:block">
                  <motion.div
                    style={{ scaleX: drive }}
                    className="h-full origin-left bg-gradient-primary"
                  />
                </div>
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">
                  0{stage + 1} / 04
                </span>
              </div>
            </div>

            <div className="relative mt-6 min-h-0 flex-1">
              {/* Split layout: portrait + chapter body */}
              <motion.div
                animate={{ opacity: stage === 0 ? 0 : 1, y: stage === 0 ? 24 : 0 }}
                transition={{ duration: 0.55, ease: lineEase }}
                style={{ pointerEvents: stage === 0 ? 'none' : 'auto' }}
                className="grid h-full grid-cols-[0.82fr_1.18fr] items-center gap-16 xl:gap-24"
              >
                <motion.div
                  style={reduced ? undefined : { y: photoY }}
                  className="mx-auto w-full max-w-[26rem]"
                >
                  <PortraitTriptych reduced={reduced} />
                </motion.div>

                <div className="flex h-full min-h-0 flex-col justify-center">
                  <AnimatePresence mode="wait" initial={false}>
                    {stage > 0 ? (
                      <motion.div
                        key={stage}
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -18 }}
                        transition={{ duration: reduced ? 0 : 0.42, ease: lineEase }}
                      >
                        {stage === 1 ? <BioStage reduced={reduced} /> : null}
                        {stage === 2 ? <ProfileStage /> : null}
                        {stage === 3 ? <LanguagesStage reduced={reduced} /> : null}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Chapter 01: the title owns the whole viewport */}
              <motion.div
                animate={{ opacity: stage === 0 ? 1 : 0, y: stage === 0 ? 0 : -34 }}
                transition={{ duration: 0.55, ease: lineEase }}
                style={{ pointerEvents: stage === 0 ? 'auto' : 'none' }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <motion.h2
                  id="about-title"
                  className="display-lg"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                >
                  {[t('title1'), t('title2')].map((line, index) => (
                    <span key={line} className="block overflow-hidden pb-[0.06em]">
                      <motion.span
                        variants={{
                          hidden: { y: '110%' },
                          visible: { y: '0%' },
                        }}
                        transition={{ duration: reduced ? 0 : 0.95, delay: reduced ? 0 : index * 0.1, ease: lineEase }}
                        className={`block ${index === 1 ? 'text-gradient' : 'text-ink'}`}
                      >
                        {line}
                      </motion.span>
                    </span>
                  ))}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.35, ease: lineEase }}
                  className="mt-8 max-w-lg text-base leading-relaxed text-muted md:text-lg"
                >
                  {t('intro')}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.55 }}
                  className="mt-12 flex items-center gap-3 text-[0.6rem] uppercase tracking-[0.24em] text-muted"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line">
                    <FiArrowDown className="h-4 w-4 animate-bounce" />
                  </span>
                  {t('scrollHint')}
                </motion.div>
              </motion.div>
            </div>

            <StageRail stage={stage} />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------ */}
      {/* Mobile / tablet: the same story, stacked                      */}
      {/* ------------------------------------------------------------ */}
      <div className="container-shell section-pad lg:hidden">
        <Reveal>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-primary" />
            {t('eyebrow')}
          </p>
          <h2 id="about-title-mobile" className="display-lg">
            {t('title1')}
            <span className="block text-gradient">{t('title2')}</span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">{t('intro')}</p>
        </Reveal>

        <div className="mt-12">
          <PortraitTriptych reduced={reduced} />
        </div>

        <div className="mt-14 space-y-14">
          <Reveal>
            <BioStage reduced={reduced} />
          </Reveal>
          <Reveal>
            <ProfileStage />
          </Reveal>
          <Reveal>
            <LanguagesStage reduced={reduced} />
          </Reveal>
        </div>

      </div>
    </section>
  );
}
