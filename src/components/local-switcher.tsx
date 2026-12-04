'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

interface LocalSwitcherProps {
  className?: string;
}

export default function LocalSwitcher({ className }: LocalSwitcherProps) {
  const [, startTransition] = useTransition();
  const router = useRouter();
  const activeLocale = useLocale();
  const [isOpen, setIsOpen] = useState(false);

  const onSelectChange = (locale: string) => {
    startTransition(() => {
      router.replace(`/${locale}`);
      setIsOpen(false);
    });
  };

  const locales = [
    { code: 'en', label: 'English', flag: '/usages/united-kingdom.png' },
    { code: 'fr', label: 'Français', flag: '/usages/france.png' },
  ];

  const active = locales.find((locale) => locale.code === activeLocale) ?? locales[0];

  return (
    <div className={`relative inline-block ${className ?? ''}`}>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Change language"
        className="flex items-center gap-2 rounded-full border border-line bg-bg/40 px-2.5 py-2 text-xs font-medium uppercase tracking-wide text-ink transition-colors hover:border-accent/50"
      >
        <Image
          src={active.flag}
          alt=""
          width={18}
          height={18}
          className="rounded-full border border-white/15"
        />
        <span>{active.code}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="text-[0.55rem] text-muted"
        >
          &#9660;
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.ul
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="listbox"
            className="absolute right-0 z-50 mt-2 min-w-[9rem] overflow-hidden rounded-2xl border border-line bg-surface/95 p-1.5 shadow-card backdrop-blur-xl"
          >
            {locales.map((locale) => (
              <li key={locale.code} role="option" aria-selected={locale.code === activeLocale}>
                <button
                  type="button"
                  onClick={() => onSelectChange(locale.code)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-surface-2 ${
                    locale.code === activeLocale ? 'text-ink' : 'text-muted'
                  }`}
                >
                  <Image
                    src={locale.flag}
                    alt=""
                    width={18}
                    height={18}
                    className="rounded-full border border-white/15"
                  />
                  {locale.label}
                  {locale.code === activeLocale ? (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
                  ) : null}
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
