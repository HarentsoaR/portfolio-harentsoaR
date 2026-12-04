'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { categorizedSkills, SkillCategory, skillsData } from '@/data/skills';
import { Marquee } from '@/components/ui/Marquee';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

function SkillPill({ name, icon }: { name: string; icon: ReactNode }) {
  return (
    <span className="mx-1.5 flex items-center gap-3 rounded-full border border-line bg-surface/40 px-4 py-2.5 text-sm text-ink transition-colors hover:border-accent/40 hover:bg-surface">
      <span className="flex h-5 w-5 items-center justify-center text-accent-soft [&_svg]:h-4 [&_svg]:w-4">
        {icon}
      </span>
      {name}
    </span>
  );
}

export function Skills() {
  const t = useTranslations('SkillsPage');
  const categories = Object.keys(categorizedSkills) as SkillCategory[];

  const firstRow = skillsData.slice(0, Math.ceil(skillsData.length / 2));
  const secondRow = skillsData.slice(Math.ceil(skillsData.length / 2));

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 grid-lines opacity-20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,var(--bg)_80%)]" />
      </div>

      <div className="container-shell section-pad">
        <SectionHeading
          eyebrow={t('eyebrow')}
          title={
            <span id="skills-title">
              {t('titlePart1')} <span className="text-gradient">{t('titlePart2')}</span>
            </span>
          }
          description={t('description')}
        />

        <Reveal delay={0.1} className="mt-14 space-y-3">
          <Marquee>
            {firstRow.map((skill) => (
              <SkillPill key={`a-${skill.name}`} name={skill.name} icon={skill.icon} />
            ))}
          </Marquee>
          <Marquee reverse>
            {secondRow.map((skill) => (
              <SkillPill key={`b-${skill.name}`} name={skill.name} icon={skill.icon} />
            ))}
          </Marquee>
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const items = categorizedSkills[category];
            return (
              <Reveal key={category} delay={index * 0.06}>
                <article className="group h-full rounded-3xl border border-line bg-surface/40 p-6 transition-colors duration-300 hover:border-accent/40 hover:bg-surface md:p-7">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {t(category)}
                    </h3>
                    <span className="font-mono text-[0.62rem] tracking-[0.18em] text-muted">
                      {String(items.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="mt-4 h-px w-full overflow-hidden bg-line">
                    <div
                      className="h-full bg-gradient-primary transition-all duration-700"
                      style={{ width: `${Math.min(100, items.length * 12 + 20)}%` }}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2 text-sm text-muted">
                    {items.slice(0, 5).map((skill) => (
                      <span key={skill.name}>{skill.name}</span>
                    ))}
                    {items.length > 5 ? (
                      <span className="text-accent-soft">+{items.length - 5}</span>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            );
          })}

          <Reveal delay={0.3}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/15 via-surface/40 to-accent-soft/10 p-6 md:p-7">
              <p className="eyebrow text-accent-soft">{t('alwaysLearning')}</p>
              <div>
                <p className="mt-6 font-display text-2xl font-semibold leading-tight">
                  {t('stackNote')}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{t('stackNoteSub')}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
