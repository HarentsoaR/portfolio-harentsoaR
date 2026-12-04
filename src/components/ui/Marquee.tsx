'use client';

import React from 'react';

type MarqueeProps = {
  children: React.ReactNode;
  reverse?: boolean;
  className?: string;
};

export function Marquee({ children, reverse = false, className = '' }: MarqueeProps) {
  return (
    <div className={`marquee-mask relative overflow-hidden ${className}`} aria-hidden="true">
      <div className={`marquee-track ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center">{children}</div>
      </div>
    </div>
  );
}
