'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/context/UserContext';
import { useRouter } from 'next/navigation';
import { cycleSettingsSchema } from '@/lib/validation';
import PushToggle from '@/components/PushToggle';
import DataControls from '@/components/DataControls';
import AppLockSettings from '@/components/AppLockSettings';
import Link from 'next/link';

export default function SettingsPage() {
  const { user, updateProfile, signOut } = useUser();
  const router = useRouter();

  const [cycleLength, setCycleLength] = useState(user?.averageCycleLength ?? 28);
  const [periodLength, setPeriodLength] = useState(user?.averagePeriodLength ?? 5);
  const [saved, setSaved] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSave = async () => {
    const result = cycleSettingsSchema.safeParse({
      averageCycleLength: cycleLength,
      averagePeriodLength: periodLength,
    });
    if (!result.success) {
      setValidationError(result.error.issues[0]?.message ?? 'Datos inválidos');
      return;
    }
    setValidationError(null);
    await updateProfile({
      averageCycleLength: cycleLength,
      averagePeriodLength: periodLength,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className="max-w-lg mx-auto px-4 pt-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold text-luna-text">Configuración</h1>
        <p className="text-sm text-luna-text-muted mt-1">Personaliza tu experiencia ⚙️</p>
      </motion.div>

      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* Profile */}
        <div className="glass rounded-3xl p-5">
          <h3 className="text-xs font-semibold text-luna-text-dim uppercase tracking-wider mb-4">
            Perfil
          </h3>
          {user ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-luna-text-muted">Nombre</span>
                <span className="text-sm text-luna-text">{user.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-luna-text-muted">Email</span>
                <span className="text-sm text-luna-text">{user.email}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-luna-text-muted mb-3">No has iniciado sesión</p>
              <button
                onClick={() => router.push('/auth/login')}
                className="px-5 py-2 rounded-xl bg-linear-to-r from-phase-luteal to-phase-follicular text-white text-sm font-medium"
              >
                Iniciar sesión
              </button>
            </div>
          )}
        </div>

        {/* Cycle settings */}
        <div className="glass rounded-3xl p-5">
          <h3 className="text-xs font-semibold text-luna-text-dim uppercase tracking-wider mb-4">
            Ciclo
          </h3>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-luna-text-muted">Duración del ciclo</span>
                <span className="text-sm font-bold text-phase-ovulation">{cycleLength} días</span>
              </div>
              <input
                type="range"
                min="21"
                max="40"
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                className="w-full accent-phase-ovulation"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-luna-text-muted">Duración del periodo</span>
                <span className="text-sm font-bold text-phase-menstrual-light">
                  {periodLength} días
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="10"
                value={periodLength}
                onChange={(e) => setPeriodLength(Number(e.target.value))}
                className="w-full accent-phase-menstrual-light"
              />
            </div>
          </div>

          {user && (
            <motion.button
              onClick={handleSave}
              className="w-full mt-4 py-3 rounded-2xl font-semibold text-sm bg-linear-to-r from-phase-luteal to-phase-follicular text-white"
              whileTap={{ scale: 0.98 }}
            >
              {saved ? '✨ Guardado' : 'Guardar cambios'}
            </motion.button>
          )}
          {validationError && (
            <p className="text-xs text-phase-menstrual-light text-center mt-2">{validationError}</p>
          )}
        </div>

        {/* About */}
        <div className="glass rounded-3xl p-5">
          <h3 className="text-xs font-semibold text-luna-text-dim uppercase tracking-wider mb-4">
            Acerca de
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-luna-text-muted">Versión</span>
              <span className="text-sm text-luna-text">1.0.0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-luna-text-muted">Tema</span>
              <span className="text-sm text-luna-text">Luna Nocturna 🌙</span>
            </div>
          </div>
        </div>

        {user && <PushToggle />}
        {user && <AppLockSettings />}
        <DataControls />
        <Link
          href="/privacy"
          className="block text-center text-xs text-luna-text-dim underline mb-6"
        >
          Privacidad
        </Link>

        {/* Sign out */}
        {user && (
          <motion.button
            onClick={handleSignOut}
            className="w-full py-3 rounded-2xl text-sm text-phase-menstrual-light border border-phase-menstrual/30 mb-8"
            whileTap={{ scale: 0.98 }}
          >
            Cerrar sesión
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
