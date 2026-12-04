'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { FiMoon, FiSun } from 'react-icons/fi';
import { useTheme } from './ThemeProvider';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const t = useTranslations('Header');
  const { resolvedTheme, toggle, mounted } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const label = !mounted
    ? t('themeToggle')
    : isDark
      ? t('themeToLight')
      : t('themeToDark');

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line text-muted transition-colors hover:border-accent/50 hover:text-ink ${className}`}
    >
      <span className="sr-only">{t('themeToggle')}</span>
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={mounted ? (isDark ? 'moon' : 'sun') : 'placeholder'}
          initial={{ opacity: 0, rotate: -40, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 40, scale: 0.7 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center"
        >
          {mounted && !isDark ? (
            <FiMoon className="h-[1.05rem] w-[1.05rem]" />
          ) : (
            <FiSun className="h-[1.05rem] w-[1.05rem]" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
