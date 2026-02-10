'use client';

import { motion } from 'framer-motion';

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <motion.div
        className="text-6xl"
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        🌙
      </motion.div>
      <p className="text-sm text-luna-text-muted mt-4">Sincronizando con la luna...</p>
    </div>
  );
}
