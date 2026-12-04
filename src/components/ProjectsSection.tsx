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
import { useEffect, useRef, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { projects } from '@/data/projects';

type GalleryItemProps = {
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  liveUrl?: string;
  gitUrls?: { label: string; url: string }[];
};

function GalleryItem({
  index,
  total,
  progress,
  reduced,
  title,
  description,
  image,
  technologies,
  liveUrl,
  gitUrls,
}: GalleryItemProps) {
  const segment = 1 / total;
  const center = (index + 0.5) * segment;
  const spread = segment * 0.75;

  const scale = useTransform(
    progress,
    [center - spread, center, center + spread],
    [0.96, 1, 0.96],
  );
  const y = useTransform(
    progress,
    [center - spread, center, center + spread],
    [18, 0, 18],
  );
  const rotate = useTransform(
    progress,
    [center - segment, center, center + segment],
    [1.2, 0, -1.2],
  );

  return (
    <motion.div
      style={
        reduced
          ? undefined
          : { scale, y, rotate, transformOrigin: 'center 70%' }
      }
      className="w-[78vw] max-w-[22rem] shrink-0 sm:w-[58vw] lg:w-[42vw] lg:max-w-[34rem] xl:w-[36rem]"
    >
      <ProjectCard
        index={index}
        title={title}
        description={description}
        image={image}
        technologies={technologies}
        liveUrl={liveUrl}
        gitUrls={gitUrls}
      />
    </motion.div>
  );
}

export function ProjectsSection() {
  const t = useTranslations('IndexPage');
  const tProjects = useTranslations('ProjectsSection');
  const reduced = Boolean(useReducedMotion());

  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      const trackWidth = trackRef.current.scrollWidth;
      setDistance(Math.max(0, trackWidth - window.innerWidth + 80));
    };

    measure();
    window.addEventListener('resize', measure);

    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);

    return () => {
      window.removeEventListener('resize', measure);
      observer.disconnect();
    };
  }, []);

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

  const x = useTransform(progress, [0, 1], [0, -distance]);
  const dotX = useTransform(progress, [0, 1], ['0%', '100%']);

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
      {/* Desktop: pinned horizontal gallery */}
      <div
        ref={wrapperRef}
        className="relative hidden lg:block"
        style={{ height: distance ? `calc(100svh + ${distance}px)` : '130vh' }}
      >
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-24">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="glow-orb right-[6%] top-1/4 h-96 w-96 bg-accent/10 dark:bg-accent/10" />
            <div className="glow-orb bottom-10 left-[8%] h-80 w-80 bg-accent-soft/5 dark:bg-accent-soft/10" />
          </div>

          <div className="container-shell flex flex-col gap-8 pb-8 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow={tProjects('eyebrow')}
              title={
                <span id="projects-title">
                  {t('featuredProjects')}{' '}
                  <span className="text-gradient">{tProjects('titleAccent')}</span>
                </span>
              }
              description={tProjects('description')}
            />

            <div className="flex shrink-0 items-center gap-4">
              <span className="font-mono text-xs tracking-[0.2em] text-muted">
                {String(active + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
              <a
                href="https://github.com/HarentsoaR"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 font-display text-sm text-ink transition-colors hover:border-accent/60"
              >
                <FaGithub className="h-4 w-4" />
                {tProjects('viewGithub')}
              </a>
            </div>
          </div>

          <div className="relative" style={{ perspective: '1400px' }}>
            <motion.div
              ref={trackRef}
              style={{ x }}
              className="flex w-max gap-5 pl-6 pr-20 will-change-transform [transform-style:preserve-3d] xl:pl-[calc((100vw-80rem)/2+3rem)]"
            >
              {projects.map((project, index) => (
                <GalleryItem
                  key={project.key}
                  index={index}
                  total={projects.length}
                  progress={progress}
                  reduced={reduced}
                  title={t(project.key)}
                  description={t(project.descriptionKey)}
                  image={project.image}
                  technologies={project.technologies}
                  liveUrl={project.liveUrl}
                  gitUrls={project.gitUrls}
                />
              ))}
            </motion.div>
          </div>

          <div className="container-shell mt-8 flex items-center gap-4">
            <div className="relative h-px flex-1 overflow-hidden bg-line">
              <motion.div
                style={{ scaleX: progress }}
                className="absolute inset-y-0 left-0 w-full origin-left bg-gradient-primary"
              />
              <motion.span
                style={{ x: dotX }}
                className="absolute -top-1 h-2 w-2 -translate-x-1/2 rounded-full bg-accent shadow-glow-sm"
              />
            </div>
            <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">
              {tProjects('scrollHint')}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: vertical stack */}
      <div className="container-shell section-pad lg:hidden">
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
