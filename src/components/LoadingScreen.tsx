'use client';

import { motion } from 'framer-motion';
import { FlippingLoader } from './FlippingLoader';

export const LoadingScreen: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-bg-deep"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/50 bg-gradient-primary font-display text-sm font-bold text-ink-deep shadow-glow">
          HR
        </span>
        <span className="font-display text-xl font-bold tracking-tight text-ink">
          Harentsoa<span className="text-gradient-primary">.</span>
        </span>
      </div>
      <FlippingLoader />
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-muted">
        Loading experience
      </p>
    </motion.div>
  );
};
