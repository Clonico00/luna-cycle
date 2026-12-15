'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '@/context/UserContext';
import { APP_TAGLINE } from '@/lib/brand';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signInWithEmail } = useUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');

    const result = await signInWithEmail(email);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6">
      {/* Background orb */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-100 h-100 rounded-full animate-pulse-glow"
          style={{
            background: 'radial-gradient(circle, rgba(123, 75, 148, 0.15), transparent 70%)',
          }}
        />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <motion.div
            className="text-6xl mb-4"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            🌙
          </motion.div>
          <h1 className="text-3xl font-bold text-luna-text">Lunara</h1>
          <p className="text-sm text-luna-text-muted mt-2">{APP_TAGLINE}</p>
        </div>

        <AnimatePresence mode="wait">
          {!sent ? (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              className="glass rounded-3xl p-6 space-y-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div>
                <label
                  htmlFor="email"
                  className="text-xs font-medium text-luna-text-muted uppercase tracking-wider block mb-2"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full bg-luna-surface/50 border border-luna-border rounded-xl px-4 py-3 text-sm text-luna-text placeholder:text-luna-text-dim focus:outline-none focus:border-phase-luteal/50 transition-colors"
                  required
                />
              </div>

              {error && <p className="text-xs text-phase-menstrual-light">{error}</p>}

              <motion.button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white shadow-lg shadow-phase-luteal/20 disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="inline-block"
                  >
                    ◌
                  </motion.span>
                ) : (
                  'Enviarme el enlace de acceso'
                )}
              </motion.button>

              <p className="text-[10px] text-luna-text-dim text-center">
                Te enviaremos un enlace para entrar sin contraseña
              </p>
            </motion.form>
          ) : (
            <motion.div
              key="sent"
              className="glass rounded-3xl p-8 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <motion.div
                className="text-5xl mb-4"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ✉️
              </motion.div>
              <h2 className="text-lg font-bold text-luna-text mb-2">¡Revisa tu email!</h2>
              <p className="text-sm text-luna-text-muted mb-4">
                Te hemos enviado un enlace de acceso a{' '}
                <strong className="text-luna-text">{email}</strong>
              </p>
              <p className="text-xs text-luna-text-dim mb-4">
                ¿No llega? Revisa la carpeta de spam o correo no deseado.
              </p>
              <button
                onClick={() => setSent(false)}
                className="text-xs text-phase-follicular hover:underline"
              >
                Usar otro email
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
