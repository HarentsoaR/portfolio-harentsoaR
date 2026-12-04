'use client';

import { NextIntlClientProvider } from 'next-intl';
import { AppWrapper } from '@/components/AppWrapper';
import React, { useEffect } from 'react';
import { AbstractIntlMessages } from 'next-intl'; // Import AbstractIntlMessages

interface ClientLayoutWrapperProps {
  children: React.ReactNode;
  locale: string;
  messages: AbstractIntlMessages; // Changed from any to AbstractIntlMessages
  timeZone: string;
}

export const ClientLayoutWrapper: React.FC<ClientLayoutWrapperProps> = ({
  children,
  locale,
  messages,
  timeZone,
}) => {
  // The root layout owns <html> and is rendered before the locale segment
  // is known, so sync the document language once the locale is resolved.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone={timeZone}>
      <AppWrapper>{children}</AppWrapper>
    </NextIntlClientProvider>
  );
};