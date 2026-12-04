'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { FiGithub, FiLinkedin } from 'react-icons/fi';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useScroll } from '@/hooks/useScroll';
import { startScroll, stopScroll } from '@/lib/scroll';
import { AnimatedHamburgerIcon } from './AnimatedHamburgerIcon';
import LocalSwitcher from './local-switcher';
import { ThemeToggle } from './theme/ThemeToggle';

const navItems = [
  { key: 'home', id: 'hero' },
  { key: 'about', id: 'about' },
  { key: 'story', id: 'story' },
  { key: 'career', id: 'career' },
  { key: 'projects', id: 'projects' },
  { key: 'contact', id: 'contact' },
];

export function Header() {
  const t = useTranslations('Header');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isScrolled = useScroll(12);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    if (headerRef.current) setHeaderHeight(headerRef.current.offsetHeight);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    if (isMenuOpen) stopScroll();
    else startScroll();
    return () => {
      document.body.style.overflow = '';
      startScroll();
    };
  }, [isMenuOpen]);

  const activeSectionId = useActiveSection(
    navItems.map((item) => item.id),
    headerHeight + 10,
  );

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        isScrolled ? 'py-2' : 'py-4 md:py-6'
      }`}
    >
      <nav
        aria-label="Navigation"
        className={`mx-4 flex items-center justify-between gap-4 rounded-full px-4 py-3 transition-all duration-500 md:mx-auto md:max-w-6xl md:px-6 ${
          isScrolled ? 'glass shadow-card' : 'bg-transparent'
        }`}
      >
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          aria-label="Harentsoa — accueil"
          className="group flex items-center gap-2.5"
        >
          <Image
            src="/usages/pfp.jpg"
            alt="Harentsoa Randriamaholimanana"
            className="h-9 w-9 rounded-full object-cover border border-accent/50"
            width={40}
            height={40}
          />
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            Harentsoa<span className="text-gradient-primary">.</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <li key={item.key} className="relative">
                <a
                  href={`#${item.id}`}
                  onClick={() => setIsMenuOpen(false)}
                  className={`relative block px-3.5 py-2 text-sm transition-colors ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t(item.key)}
                  {isActive ? (
                    <motion.span
                      layoutId="active-nav"
                      className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-primary"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:flex" />
          <LocalSwitcher className="hidden sm:block" />
          <div className="lg:hidden">
            <AnimatedHamburgerIcon
              isOpen={isMenuOpen}
              onClick={() => setIsMenuOpen((current) => !current)}
            />
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            id="mobile-navigation"
            aria-label="Navigation"
            className="fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-bg-deep/95 px-6 pb-10 pt-28 backdrop-blur-2xl lg:hidden"
          >
            <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
              <div className="glow-orb left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 bg-accent/15" />
              <div className="absolute inset-0 grid-lines opacity-25" />
            </div>

            <ul className="flex flex-col gap-1">
              {navItems.map((item, index) => (
                <motion.li
                  key={item.key}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + index * 0.05, duration: 0.4 }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="group flex items-baseline justify-between border-b border-line py-5"
                  >
                    <span className="font-display text-3xl font-semibold text-ink transition-colors group-hover:text-accent-soft">
                      {t(item.key)}
                    </span>
                    <span className="font-mono text-[0.6rem] tracking-[0.2em] text-muted">
                      0{index + 1}
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="mt-auto flex flex-col gap-6 pt-10"
            >
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <LocalSwitcher />
                <div className="flex items-center gap-3">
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
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
