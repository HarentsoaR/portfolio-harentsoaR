'use client';

import { motion, useReducedMotion } from 'framer-motion';
import React from 'react';

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
};

export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  once = true,
  amount = 0.2,
}: RevealProps) {
  const reduced = useReducedMotion();

  // Keep the initial/whileInView values identical in both modes so the
  // server and client render the same inline styles and nothing stays
  // stuck mid-transform. Reduced motion just collapses the duration.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale: 0.99, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once, amount, margin: '0px 0px -8% 0px' }}
      transition={{
        duration: reduced ? 0 : 0.85,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
        opacity: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : delay },
        filter: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay },
      }}
    >
      {children}
    </motion.div>
  );
}
