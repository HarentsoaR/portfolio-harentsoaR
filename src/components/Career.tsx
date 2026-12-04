'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { FaBriefcase, FaGraduationCap } from 'react-icons/fa';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

const experienceData = [
  { position: 'fullStackDeveloper', company: 'beysOutsourcing', period: 'position2023', description: 'fullStackDescription' },
  { position: 'codeIgniterDeveloper', company: 'oneEnvironment', period: 'position2022', description: 'codeIgniterDescription' },
];

const educationData = [
  { degree: 'masterDegree', institution: 'eni', period: 'period2023-2025' },
  { degree: 'bachelorDegree', institution: 'eni', period: 'period2019-2023' },
];

export function Career() {
  const t = useTranslations('Career');
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="career" aria-labelledby="career-title" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="glow-orb right-[-8%] top-1/4 h-96 w-96 bg-accent/10" />
      </div>

      <div className="container-shell section-pad">
        <SectionHeading
          eyebrow={t('eyebrow')}
          title={
            <span id="career-title">
              {t('pageTitle')} <span className="text-gradient">{t('pageTitleAccent')}</span>
            </span>
          }
          description={t('pageSubtitle')}
        />

        {/* Experience timeline */}
        <div ref={timelineRef} className="relative mt-16 md:mt-24">
          <div className="absolute left-4 top-0 h-full w-px bg-line lg:left-1/2 lg:-translate-x-1/2" />
          <motion.div
            style={{ scaleY: lineScale }}
            className="absolute left-4 top-0 h-full w-px origin-top bg-gradient-primary shadow-glow lg:left-1/2 lg:-translate-x-1/2"
          />

          <div className="space-y-10 lg:space-y-16">
            {experienceData.map((item, index) => {
              const isRight = index % 2 === 1;
              return (
                <div key={item.position} className="relative pl-12 lg:pl-0">
                  <span className="absolute left-4 top-8 z-10 flex h-3 w-3 -translate-x-1/2 items-center justify-center rounded-full bg-accent shadow-glow lg:left-1/2">
                    <span className="h-1.5 w-1.5 rounded-full bg-ink-deep" />
                  </span>

                  <div
                    className={`lg:w-[calc(50%-3.5rem)] ${isRight ? 'lg:ml-auto' : 'lg:mr-auto'}`}
                  >
                    <Reveal delay={0.05} y={24}>
                      <article className="border-animated card-surface group p-6 transition-colors duration-300 hover:bg-surface-2/70 md:p-8">
                        <div className="flex items-center justify-between gap-4">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-bg/60 text-accent-soft">
                            <FaBriefcase className="h-4 w-4" />
                          </span>
                          <span className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted">
                            {t(item.period)}
                          </span>
                        </div>

                        <h3 className="mt-7 font-display text-2xl font-semibold leading-tight">
                          {t(item.position)}
                        </h3>
                        <p className="mt-1 text-sm text-accent-soft">{t(item.company)}</p>
                        <p className="mt-4 text-sm leading-relaxed text-muted">
                          {t(item.description)}
                        </p>
                      </article>
                    </Reveal>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Education */}
        <div className="mt-24 md:mt-32">
          <Reveal>
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px w-8 bg-gradient-primary" />
              <h3 className="font-display text-xl font-semibold text-ink">
                {t('education')}
              </h3>
            </div>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2">
            {educationData.map((item, index) => (
              <Reveal key={item.degree} delay={index * 0.08}>
                <article className="group flex items-start gap-5 rounded-3xl border border-line bg-surface/40 p-6 transition-colors duration-300 hover:border-accent/40 hover:bg-surface md:p-8">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-bg text-accent-soft">
                    <FaGraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted">
                      {t(item.period)}
                    </p>
                    <h4 className="mt-2 font-display text-lg font-semibold leading-snug">
                      {t(item.degree)}
                    </h4>
                    <p className="mt-1 text-sm text-muted">{t(item.institution)}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
