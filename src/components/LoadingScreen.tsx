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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-deep"
      role="status"
      aria-label="Loading"
    >
      <FlippingLoader />
    </motion.div>
  );
};
