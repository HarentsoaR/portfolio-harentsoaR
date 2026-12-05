'use client';

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/ui/Reveal';
import { projects } from '@/data/projects';
import { scrollWindowTo } from '@/lib/scroll';

/* The deck advances roughly two thirds of a card per project, so the cards
   overlap just enough for the fanned 3D stack seen in the design. */
const CARD_STEP_RATIO = 0.65;

type DeckCardProps = {
  index: number;
  total: number;
  progress: MotionValue<number>;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  liveUrl?: string;
  gitUrls?: { label: string; url: string }[];
};

/* A single card inside the coverflow. It derives its whole transform from the
   continuous distance to the active index, which keeps everything in sync
   with the spring-smoothed scroll progress. */
function DeckCard({
  index,
  total,
  progress,
  title,
  description,
  image,
  technologies,
  liveUrl,
  gitUrls,
}: DeckCardProps) {
  const relative = useTransform(progress, (p) => index - p * (total - 1));

  const scale = useTransform(
    relative,
    [-3, -2, -1, 0, 1, 2, 3],
    [0.84, 0.89, 0.95, 1, 0.95, 0.89, 0.84],
  );
  const y = useTransform(
    relative,
    [-3, -2, -1, 0, 1, 2, 3],
    [28, 18, 8, 0, 8, 18, 28],
  );
  const rotateY = useTransform(
    relative,
    [-3, -2, -1, 0, 1, 2, 3],
    [-16, -11, -6, 0, 6, 11, 16],
  );
  const z = useTransform(
    relative,
    [-3, -2, -1, 0, 1, 2, 3],
    [-280, -190, -100, 0, -100, -190, -280],
  );
  const opacity = useTransform(
    relative,
    [-4, -3, -2, -1.2, -0.7, 0, 0.7, 1.2, 2, 3, 4],
    [0, 0.12, 0.28, 0.5, 0.92, 1, 0.92, 0.5, 0.28, 0.12, 0],
  );

  return (
    <motion.div
      style={{
        scale,
        y,
        rotateY,
        z,
        opacity,
        transformOrigin: 'center center',
      }}
      className="will-change-transform"
    >
      <ProjectCard
        index={index}
        total={total}
        title={title}
        description={description}
        image={image}
        technologies={technologies}
        liveUrl={liveUrl}
        gitUrls={gitUrls}
        translucent
      />
    </motion.div>
  );
}

export function ProjectsSection() {
  const t = useTranslations('IndexPage');
  const tProjects = useTranslations('ProjectsSection');
  const reduced = Boolean(useReducedMotion());

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const firstCardRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);
  const [metrics, setMetrics] = useState({ cardW: 468, stageW: 652 });

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  });
  const progress = reduced ? scrollYProgress : smoothProgress;

  /* Card width is CSS-driven (responsive), so measure it and the stage to
     compute the exact track travel and overlap. */
  useEffect(() => {
    const measure = () => {
      const cardW = firstCardRef.current?.offsetWidth ?? 0;
      const stageW = stageRef.current?.offsetWidth ?? 0;
      if (!cardW || !stageW) return;
      setMetrics((current) =>
        current.cardW === cardW && current.stageW === stageW
          ? current
          : { cardW, stageW },
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (stageRef.current) observer.observe(stageRef.current);
    if (firstCardRef.current) observer.observe(firstCardRef.current);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const step = Math.round(metrics.cardW * CARD_STEP_RATIO);
  const distance = Math.max(
    0,
    (projects.length - 1) * step + metrics.cardW - metrics.stageW,
  );

  /* The track slides just far enough that its last card lands on the stage's
     right edge — first card on the left at 0, last card on the right at 1. */
  const trackX = useMotionValue(0);
  const distanceRef = useRef(distance);
  distanceRef.current = distance;

  useMotionValueEvent(progress, 'change', (value) => {
    trackX.set(-value * distanceRef.current);
    const next = Math.min(
      projects.length - 1,
      Math.max(0, Math.round(value * (projects.length - 1))),
    );
    setActive((current) => (current === next ? current : next));
  });

  useEffect(() => {
    trackX.set(-progress.get() * distance);
  }, [distance, progress, trackX]);

  const goTo = (index: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const start = wrapper.getBoundingClientRect().top + window.scrollY;
    const span = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const target = start + (index / (projects.length - 1)) * span;
    scrollWindowTo(target, 0.95);
  };

  return (
    <section
      id="projects"
      aria-label={`${t('featuredProjects')} ${tProjects('titleAccent')}`}
      className="relative"
    >
      {/* ------------------------------------------------------------ */}
      {/* Desktop: pinned coverflow — index on the left, 3D deck right.  */}
      {/* Reduced motion falls through to the stacked list below.        */}
      {/* ------------------------------------------------------------ */}
      <div
        ref={wrapperRef}
        className="relative hidden motion-safe:lg:block"
        style={{ height: `calc(100svh + ${(projects.length - 1) * 55}vh)` }}
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute left-[62%] top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.06] blur-3xl dark:bg-accent/[0.08]" />
          </div>

          <div className="container-shell grid h-full grid-cols-[20rem_minmax(0,1fr)] items-center gap-12 pb-10 pt-24 xl:grid-cols-[28.5rem_minmax(0,1fr)] xl:gap-20">
            {/* Index */}
            <div className="relative z-20 min-w-0">
              <div className="flex items-center justify-between gap-4">
                <p className="eyebrow flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-primary" />
                  {tProjects('eyebrow')}
                </p>
                <a
                  href="https://github.com/HarentsoaR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-1.5 font-display text-[0.72rem] text-ink backdrop-blur-sm transition-colors duration-300 hover:border-accent/50 hover:bg-surface"
                >
                  <FaGithub className="h-3.5 w-3.5" />
                  {tProjects('viewGithub')}
                </a>
              </div>

              <h2 id="projects-title" className="display-md mt-7">
                {t('featuredProjects')}{' '}
                <span className="text-accent">{tProjects('titleAccent')}</span>
              </h2>

              <ol className="mt-8 border-t border-line">
                {projects.map((project, index) => {
                  const isActive = index === active;
                  return (
                    <li key={project.key} className="border-b border-line">
                      <button
                        type="button"
                        onClick={() => goTo(index)}
                        aria-current={isActive ? 'true' : undefined}
                        className="group flex w-full items-center gap-4 py-[0.6rem] text-left"
                      >
                        <span
                          className={`w-5 shrink-0 font-mono text-[0.56rem] tracking-[0.14em] transition-colors duration-300 ${
                            isActive ? 'text-ink' : 'text-muted/60'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`min-w-0 flex-1 truncate font-display text-[0.82rem] leading-tight transition-colors duration-300 ${
                            isActive
                              ? 'text-ink'
                              : 'text-muted group-hover:text-ink'
                          }`}
                        >
                          {t(project.key)}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-px shrink-0 transition-all duration-300 ${
                            isActive
                              ? 'w-7 bg-ink'
                              : 'w-3 bg-line-strong group-hover:w-5 group-hover:bg-accent-soft'
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">
                  {String(active + 1).padStart(2, '0')} /{' '}
                  {String(projects.length).padStart(2, '0')}
                </span>
                <span className="font-mono text-[0.52rem] uppercase tracking-[0.2em] text-muted/70">
                  {tProjects('scrollHint')}
                </span>
              </div>
            </div>

            {/* 3D stage */}
            <div
              ref={stageRef}
              className="relative z-10 h-[36rem] xl:h-[37.5rem]"
            >
              <motion.div
                style={{ x: trackX }}
                className="absolute inset-0"
              >
                {projects.map((project, index) => {
                  const isActive = index === active;
                  return (
                    <div
                      key={project.key}
                      ref={index === 0 ? firstCardRef : undefined}
                      className={`absolute top-1/2 w-[22rem] -translate-y-1/2 xl:w-[29.25rem] ${
                        isActive ? '' : 'pointer-events-none select-none'
                      }`}
                      style={{
                        left: index * step,
                        zIndex: projects.length - Math.abs(index - active),
                        perspective: '1600px',
                      }}
                      aria-hidden={!isActive}
                      inert={!isActive}
                    >
                      <DeckCard
                        index={index}
                        total={projects.length}
                        progress={progress}
                        title={t(project.key)}
                        description={t(project.descriptionKey)}
                        image={project.image}
                        technologies={project.technologies}
                        liveUrl={project.liveUrl}
                        gitUrls={project.gitUrls}
                      />
                    </div>
                  );
                })}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------ */}
      {/* Mobile, tablet and reduced motion: vertical stack              */}
      {/* ------------------------------------------------------------ */}
      <div className="container-shell section-pad motion-safe:lg:hidden">
        <div className="flex flex-col gap-6">
          <Reveal>
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-primary" />
              {tProjects('eyebrow')}
            </p>
            <h2 id="projects-title-mobile" className="display-md">
              {t('featuredProjects')}{' '}
              <span className="text-accent">{tProjects('titleAccent')}</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              {tProjects('description')}
            </p>
          </Reveal>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {projects.map((project, index) => (
              <Reveal key={project.key} delay={Math.min(index, 5) * 0.035}>
                <ProjectCard
                  index={index}
                  total={projects.length}
                  title={t(project.key)}
                  description={t(project.descriptionKey)}
                  image={project.image}
                  technologies={project.technologies}
                  liveUrl={project.liveUrl}
                  gitUrls={project.gitUrls}
                />
              </Reveal>
            ))}
          </div>

          <Reveal>
            <a
              href="https://github.com/HarentsoaR"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 font-display text-sm text-ink transition-colors hover:border-accent/60"
            >
              <FaGithub className="h-4 w-4" />
              {tProjects('viewGithub')}
              <FiArrowUpRight className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
