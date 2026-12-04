'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { FiArrowUp, FiArrowUpRight, FiGithub, FiLinkedin } from 'react-icons/fi';
import { Reveal } from '@/components/ui/Reveal';
import { scrollWindowTo } from '@/lib/scroll';

const footerLinks = [
  { key: 'home', id: 'hero' },
  { key: 'about', id: 'about' },
  { key: 'career', id: 'career' },
  { key: 'projects', id: 'projects' },
  { key: 'contact', id: 'contact' },
];

export function Footer() {
  const t = useTranslations('Footer');
  const header = useTranslations('Header');

  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="glow-orb left-1/2 top-0 h-[26rem] w-[26rem] -translate-x-1/2 bg-accent/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_20%,var(--bg-deep)_75%)]" />
      </div>

      <div className="container-shell pt-20 md:pt-28">
        <Reveal>
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-primary" />
            {t('ctaEyebrow')}
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <Link
            href="#contact"
            className="group inline-flex flex-wrap items-end gap-x-6 gap-y-2"
          >
            <span className="display-lg max-w-4xl">
              {t('ctaTitle1')} <span className="text-gradient">{t('ctaTitle2')}</span>
            </span>
            <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-line text-ink transition-all duration-300 group-hover:border-accent/60 group-hover:bg-gradient-primary group-hover:text-ink-deep md:h-20 md:w-20">
              <FiArrowUpRight className="h-6 w-6 md:h-8 md:w-8" />
            </span>
          </Link>
        </Reveal>

        <div className="mt-16 grid gap-10 border-t border-line py-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/50 bg-gradient-primary font-display text-sm font-bold text-ink-deep">
                HR
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                Harentsoa<span className="text-gradient-primary">.</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              {t('tagline')}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com/HarentsoaR"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent/50 hover:text-ink"
              >
                <FiGithub className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com/in/harentsoa-randriamaholimanana-a005902a4"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent/50 hover:text-ink"
              >
                <FiLinkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow mb-4">{t('navigation')}</p>
            <ul className="space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.key}>
                  <Link
                    href={`#${link.id}`}
                    className="text-sm text-muted transition-colors hover:text-ink"
                  >
                    {header(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow mb-4">{t('elsewhere')}</p>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <a
                  href="mailto:randriamaholimanana1@gmail.com"
                  className="transition-colors hover:text-ink"
                >
                  Email
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/HarentsoaR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-ink"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/harentsoa-randriamaholimanana-a005902a4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-ink"
                >
                  LinkedIn
                </a>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollWindowTo(0)}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
                >
                  <FiArrowUp className="h-3.5 w-3.5" />
                  {t('backToTop')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {t('allRightsReserved')}
          </p>
          <p>{t('builtWith')}</p>
        </div>
      </div>
    </footer>
  );
}
