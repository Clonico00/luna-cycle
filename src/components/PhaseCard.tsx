/**
 * @module PhaseCard
 *
 * Card component that displays a single {@link CyclePhase}.
 *
 * **Two render modes:**
 * - **Full** (default) — gradient background, description and tips list.
 * - **Compact** (`compact={true}`) — single-line row used in phase lists.
 *
 * The `isActive` prop triggers a `layoutId` spring animation to
 * visually indicate the user’s current phase.
 *
 * @example
 * ```tsx
 * <PhaseCard phase="ovulation" isActive />
 * <PhaseCard phase="luteal" compact onClick={() => select('luteal')} />
 * ```
 */

'use client';

import { motion } from 'framer-motion';
import { CyclePhase } from '@/types';
import { PHASES } from '@/lib/constants';

/**
 * Props for the {@link PhaseCard} component.
 */
export interface PhaseCardProps {
  phase: CyclePhase;
  isActive?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export default function PhaseCard({ phase, isActive = false, compact = false, onClick }: PhaseCardProps) {
  const info = PHASES[phase];

  if (compact) {
    return (
      <motion.button
        onClick={onClick}
        className={`relative flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 w-full text-left ${
          isActive
            ? 'glass border-white/10'
            : 'hover:bg-luna-surface-light/30'
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {isActive && (
          <motion.div
            layoutId="active-phase"
            className="absolute inset-0 rounded-2xl"
            style={{
              background: `linear-gradient(135deg, ${info.gradientFrom}20, ${info.gradientTo}10)`,
              border: `1px solid ${info.color}30`,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
        <span className="text-2xl relative z-10">{info.emoji}</span>
        <div className="relative z-10">
          <p className="text-sm font-medium text-luna-text">{info.name}</p>
          <p className="text-xs text-luna-text-muted">{info.season}</p>
        </div>
      </motion.button>
    );
  }

  return (
    <motion.div
      className="relative overflow-hidden rounded-3xl p-6"
      style={{
        background: `linear-gradient(135deg, ${info.gradientFrom}, ${info.gradientTo})`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Decorative circles */}
      <div
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20"
        style={{ background: info.gradientFrom }}
      />
      <div
        className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full opacity-10"
        style={{ background: info.color }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">{info.emoji}</span>
          <div>
            <h3 className="text-xl font-bold text-white">{info.name}</h3>
            <p className="text-sm text-white/70">{info.season}</p>
          </div>
        </div>

        <p className="text-sm text-white/80 mb-4 leading-relaxed">{info.description}</p>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-white/80">
            ⚡ {info.energy}
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Consejos</p>
          {info.tips.slice(0, 3).map((tip, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-white/40 text-xs mt-0.5">✦</span>
              <p className="text-xs text-white/70">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
