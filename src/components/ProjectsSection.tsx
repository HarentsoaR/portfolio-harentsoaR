'use client';

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/ui/Reveal';
import { projects } from '@/data/projects';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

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

const R_POINTS = [-2.6, -1.15, -0.9, -0.5, 0, 0.5, 0.9, 1.15, 2.6];

// Film-strip model: cards stack vertically from the active position.
// Active card in front, neighbours rise from below/lift above.
// Opacity stays at 1 on the centre cluster so cards never ghost through.
function deckOpacity(relativeIndex: number) {
  const d = Math.abs(relativeIndex);
  if (d <= 0.75) return 1;
  return Math.max(0, 1 - (d - 0.75) / 0.4);
}

function useDeckTransforms(
  index: number,
  total: number,
  progress: MotionValue<number>,
) {
  const span = Math.max(1, total - 1);

  const points = useMemo(() => {
    const inner = R_POINTS.map((r) => (index + r) / span).filter(
      (p) => p > 0.0001 && p < 0.9999,
    );
    return [0, ...inner, 1];
  }, [index, span]);

  const relative = (p: number) => p * span - index;

  const y = useTransform(
    progress,
    points,
    points.map((p) => -relative(p) * 680),
  );
  const z = useTransform(
    progress,
    points,
    points.map((p) => -Math.min(Math.abs(relative(p)), 2.2) * 150),
  );
  const rotateX = useTransform(
    progress,
    points,
    points.map((p) => clamp(relative(p) * 10, -18, 18)),
  );
  const rotateY = useTransform(
    progress,
    points,
    points.map((p) => clamp(-relative(p) * 8, -14, 14)),
  );
  const scale = useTransform(
    progress,
    points,
    points.map((p) => 1 - Math.min(Math.abs(relative(p)), 2.2) * 0.04),
  );
  const opacity = useTransform(
    progress,
    points,
    points.map((p) => deckOpacity(relative(p))),
  );

  return { y, z, rotateX, rotateY, scale, opacity };
}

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
  const { y, z, rotateX, rotateY, scale, opacity } = useDeckTransforms(
    index,
    total,
    progress,
  );
  const interactive = index === 0;

  return (
    <motion.div
      style={{
        y,
        z,
        rotateX,
        rotateY,
        scale,
        opacity,
        transformStyle: 'preserve-3d',
        zIndex: 40 - Math.abs(index - 0),
      }}
      aria-hidden={!interactive}
      inert={!interactive}
      className={`absolute inset-0 flex items-center justify-center px-2 will-change-transform ${
        interactive ? '' : 'pointer-events-none select-none'
      }`}
    >
      <div className="w-full max-w-[23rem] xl:max-w-[30rem]">
        <ProjectCard
          index={index}
          total={total}
          title={title}
          description={description}
          image={image}
          technologies={technologies}
          liveUrl={liveUrl}
          gitUrls={gitUrls}
        />
      </div>
    </motion.div>
  );
}

export function ProjectsSection() {
  const t = useTranslations('IndexPage');
  const tProjects = useTranslations('ProjectsSection');
  const reduced = Boolean(useReducedMotion());

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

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

  useMotionValueEvent(progress, 'change', (value) => {
    const next = Math.min(
      projects.length - 1,
      Math.max(0, Math.round(value * (projects.length - 1))),
    );
    setActive((current) => (current === next ? current : next));
  });

  return (
    <section
      id="projects"
      aria-label={`${t('featuredProjects')} ${tProjects('titleAccent')}`}
      className="relative"
    >
      {/* ------------------------------------------------------------ */}
      {/* Desktop: pinned 3D film-strip deck.                      */}
      {/* The whole markup stays identical for reduced motion, where the */}
      {/* vertical stack below is shown (pure CSS class switch).      */}
      {/* ------------------------------------------------------------ */}
      <div
        ref={wrapperRef}
        className="relative hidden motion-safe:lg:block"
        style={{ height: `calc(100svh + ${(projects.length - 1) * 55}vh)` }}
      >
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-24">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="glow-orb right-[4%] top-1/4 h-96 w-96 bg-accent/10 dark:bg-accent/10" />
            <div className="glow-orb bottom-10 left-[6%] h-80 w-80 bg-accent-soft/5 dark:bg-accent-soft/10" />
            <div className="absolute inset-0 grid-lines opacity-10" />
          </div>

          <div className="container-shell grid min-h-0 flex-1 gap-14 pb-10 xl:gap-20">
            {/* Index sidebar */}
            <div className="flex min-h-0 flex-col justify-center">
              <p className="eyebrow mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-primary" />
                {tProjects('eyebrow')}
              </p>

              <h2 id="projects-title" className="display-md mt-4">
                {t('featuredProjects')}{' '}
                <span className="text-gradient">{tProjects('titleAccent')}</span>
              </h2>

              <ol className="mt-8 border-t border-line space-y-1">
                {projects.map((project, index) => {
                  const isActive = index === active;
                  return (
                    <li key={project.key} className="border-b">
                      <button
                        type="button"
                        onClick={() => setActive(index)}
                        aria-current={isActive ? 'true' : undefined}
                        className={`group flex w-full cursor-pointer items-center gap-4 py-2 text-left ${
                          isActive ? 'text-accent-soft' : 'text-muted/60'
                        }`}
                      >
                        <span className="font-mono text-[0.56rem] tracking-[0.16em]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-display text-sm">
                          {t(project.key)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-px transition-all duration-300 ${
                            isActive ? 'w-8 bg-gradient-primary' : 'w-3 bg-line-strong'
                          } group-hover:w-5"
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

            {/* 3D Deck */}
            <div
              className="relative h-full min-h-0"
              style={{ perspective: '1800px' }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[62%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
              />

              <div
                className="relative h-full w-full"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {projects.map((project, index) => (
                  <DeckCard
                    key={project.key}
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
                ))}
              </div>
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
              <span className="text-gradient">{tProjects('titleAccent')}</span>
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