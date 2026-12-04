'use client';

import { AnimatePresence, motion } from 'framer-motion';
import emailjs from 'emailjs-com';
import { useTranslations } from 'next-intl';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { FaEnvelope, FaGithub, FaLinkedin, FaMapMarkerAlt } from 'react-icons/fa';
import { FiArrowUpRight, FiCheck, FiSend } from 'react-icons/fi';
import { Reveal } from '@/components/ui/Reveal';

type FormState = 'idle' | 'loading' | 'success' | 'error';

export function Contact() {
  const t = useTranslations('Contact');
  const profile = useTranslations('ProfileSection');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formState, setFormState] = useState<FormState>('idle');

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = event.target;
    setFormData((current) => ({ ...current, [id]: value }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormState('loading');

    const serviceID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? 'YOUR_SERVICE_ID';
    const templateID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? 'YOUR_TEMPLATE_ID';
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? 'YOUR_USER_ID';

    // If EmailJS is not configured yet, fall back to the visitor's mail client
    // so the contact CTA always works.
    if (serviceID.startsWith('YOUR_') || publicKey.startsWith('YOUR_')) {
      const subject = encodeURIComponent(`Portfolio — ${formData.name || 'New project'}`);
      const body = encodeURIComponent(
        `${formData.message}\n\n— ${formData.name}\n${formData.email}`,
      );
      window.location.href = `mailto:randriamaholimanana1@gmail.com?subject=${subject}&body=${body}`;
      setFormState('success');
      setTimeout(() => setFormState('idle'), 4000);
      return;
    }

    emailjs
      .send(serviceID, templateID, { ...formData }, publicKey)
      .then(() => {
        setFormState('success');
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => setFormState('idle'), 4000);
      })
      .catch(() => {
        setFormState('error');
        setTimeout(() => setFormState('idle'), 4000);
      });
  };

  const channels = [
    {
      icon: FaEnvelope,
      label: t('emailChannel'),
      value: 'randriamaholimanana1@gmail.com',
      href: 'mailto:randriamaholimanana1@gmail.com',
    },
    {
      icon: FaMapMarkerAlt,
      label: t('locationChannel'),
      value: 'Antananarivo, Madagascar',
      href: 'https://www.google.com/maps/place/Antananarivo,+Madagascar',
    },
    {
      icon: FaLinkedin,
      label: 'LinkedIn',
      value: '/in/harentsoa',
      href: 'https://linkedin.com/in/harentsoa-randriamaholimanana-a005902a4',
    },
    {
      icon: FaGithub,
      label: 'GitHub',
      value: '@HarentsoaR',
      href: 'https://github.com/HarentsoaR',
    },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="glow-orb left-1/2 top-0 h-[36rem] w-[36rem] -translate-x-1/2 bg-accent/15" />
        <div className="absolute inset-0 grid-lines opacity-20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--bg)_80%)]" />
      </div>

      <div className="container-shell section-pad">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* Left */}
          <div>
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-primary" />
                {t('eyebrow')}
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <h2 id="contact-title" className="display-lg max-w-xl">
                {t('title1')} <span className="text-gradient">{t('title2')}</span>
              </h2>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-7 max-w-md text-base leading-relaxed text-muted md:text-lg">
                {t('intro')}
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {channels.map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <a
                      key={channel.label}
                      href={channel.href}
                      target={channel.href.startsWith('mailto') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 rounded-2xl border border-line bg-surface/40 p-4 transition-colors hover:border-accent/40 hover:bg-surface"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bg text-accent-soft">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[0.56rem] uppercase tracking-[0.16em] text-muted">
                          {channel.label}
                        </span>
                        <span className="mt-0.5 block break-words text-sm leading-snug text-ink">
                          {channel.value}
                        </span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-8 rounded-3xl border border-accent/25 bg-gradient-to-br from-accent/10 via-surface/30 to-accent-soft/10 p-6">
                <p className="eyebrow text-accent-soft">{t('availabilityTitle')}</p>
                <p className="mt-3 font-display text-xl font-semibold text-ink">
                  {profile('personalInfo.availability')}
                </p>
                <p className="mt-2 text-sm text-muted">{t('availabilityValue')}</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {t('responseTime')}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Form */}
          <Reveal delay={0.1}>
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2.5rem] bg-gradient-primary opacity-10 blur-2xl" />
              <form
                onSubmit={handleSubmit}
                className="relative rounded-[2rem] glass p-6 md:p-9"
                noValidate
              >
                <div className="mb-8 flex items-center justify-between gap-4">
                  <div>
                    <p className="eyebrow text-accent-soft">{t('formEyebrow')}</p>
                    <p className="mt-2 font-display text-xl font-semibold text-ink">
                      {t('formTitle')}
                    </p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-bg/50 text-accent-soft">
                    <FiSend className="h-4 w-4" />
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {formState === 'success' ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="flex flex-col items-center justify-center py-16 text-center"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
                        <FiCheck className="h-7 w-7" />
                      </span>
                      <h3 className="mt-6 font-display text-2xl font-semibold">
                        {t('messageSent')}
                      </h3>
                      <p className="mt-2 max-w-xs text-sm text-muted">{t('thanks')}</p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-5"
                    >
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="name" className="eyebrow mb-2 block">
                            {t('name')}
                          </label>
                          <input
                            id="name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder={t('namePlaceholder')}
                            required
                            className="w-full rounded-2xl border border-line bg-bg/40 px-5 py-4 text-base text-ink placeholder:text-muted/50 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
                          />
                        </div>
                        <div>
                          <label htmlFor="email" className="eyebrow mb-2 block">
                            {t('email')}
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder={t('emailPlaceholder')}
                            required
                            className="w-full rounded-2xl border border-line bg-bg/40 px-5 py-4 text-base text-ink placeholder:text-muted/50 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="message" className="eyebrow mb-2 block">
                          {t('message')}
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={6}
                          value={formData.message}
                          onChange={handleInputChange}
                          placeholder={t('messagePlaceholder')}
                          required
                          className="w-full resize-none rounded-2xl border border-line bg-bg/40 px-5 py-4 text-base text-ink placeholder:text-muted/50 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <button
                          type="submit"
                          disabled={formState === 'loading'}
                          className="group inline-flex items-center gap-2 rounded-full bg-gradient-primary px-7 py-4 font-display text-sm font-medium text-ink-deep shadow-glow transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {formState === 'loading' ? t('sending') : t('sendMessage')}
                          <FiArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                        <p className="text-xs text-muted">{t('formNote')}</p>
                      </div>

                      <div aria-live="polite">
                        {formState === 'error' ? (
                          <p className="text-sm text-danger">{t('error')}</p>
                        ) : null}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
