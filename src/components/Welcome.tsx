'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { APP_NAME, APP_TAGLINE } from '@/lib/brand';

const POINTS = [
  {
    icon: '🌙',
    title: 'Tu ciclo, contado en lunas',
    text: 'Luna nueva, creciente, llena y menguante: cada fase trae su energía, su ánimo y sus consejos. No es una tabla de fechas, es un mapa de cómo te sientes.',
  },
  {
    icon: '⚡',
    title: 'Un toque y listo',
    text: 'Registra tu periodo en un segundo, corrige días pasados cuando quieras y recibe avisos antes de que llegue.',
  },
  {
    icon: '🔒',
    title: 'Tuyo y privado',
    text: 'Sin anuncios ni venta de datos. Puedes descargar o borrar todo cuando quieras.',
  },
];

/** Landing shown to signed-out visitors instead of the app. */
export default function Welcome() {
  return (
    <div className="flex flex-col items-center px-6 pt-14 pb-10 max-w-lg mx-auto">
      <motion.div
        className="text-7xl"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
        aria-hidden="true"
      >
        🌙
      </motion.div>
      <motion.h1
        className="text-4xl font-bold text-luna-text mt-5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {APP_NAME}
      </motion.h1>
      <p className="text-base text-luna-text-muted mt-2 text-center">{APP_TAGLINE}</p>

      <div className="w-full space-y-3 mt-10">
        {POINTS.map((p, i) => (
          <motion.div
            key={p.title}
            className="glass rounded-3xl p-5 flex gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.1 }}
          >
            <span className="text-2xl" aria-hidden="true">
              {p.icon}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-luna-text">{p.title}</h2>
              <p className="text-xs text-luna-text-muted leading-relaxed mt-1">{p.text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <Link
        href="/auth/login"
        className="mt-8 w-full text-center py-3.5 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
      >
        Empezar
      </Link>
      <p className="text-xs text-luna-text-dim mt-3 text-center">
        Sin contraseñas: entras con un enlace que te enviamos por email.
      </p>
      <Link href="/privacy" className="text-xs text-luna-text-dim underline mt-6">
        Privacidad
      </Link>
    </div>
  );
}
