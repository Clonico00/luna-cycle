/**
 * @module MoonOrb
 *
 * Hero visual component — an animated moon orb that represents
 * the user’s current cycle phase.
 *
 * Features:
 * - Radial glow that pulses with a breathing animation.
 * - SVG progress ring with individual day markers.
 * - Phase-specific shadow overlay to simulate the lunar phase look.
 * - Central emoji and “Día N” label.
 *
 * ```tsx
 * <MoonOrb phase="follicular" progress={0.35} currentDay={10} cycleLength={28} />
 * ```
 */

'use client';

import { motion } from 'framer-motion';
import { CyclePhase } from '@/types';
import { PHASES } from '@/lib/constants';

/**
 * Props for the {@link MoonOrb} component.
 */
export interface MoonOrbProps {
  phase: CyclePhase;
  progress: number; // 0 to 1
  currentDay: number;
  cycleLength: number;
  size?: number;
}

const GLOW_COLORS: Record<CyclePhase, string> = {
  menstrual: 'rgba(139, 26, 74, 0.6)',
  follicular: 'rgba(74, 144, 217, 0.6)',
  ovulation: 'rgba(245, 200, 66, 0.8)',
  luteal: 'rgba(123, 75, 148, 0.6)',
};

const ORB_GRADIENTS: Record<CyclePhase, [string, string, string]> = {
  menstrual: ['#B8366E', '#8B1A4A', '#2D0A1E'],
  follicular: ['#6BA8E8', '#4A90D9', '#1A2B4A'],
  ovulation: ['#FFD966', '#F5C842', '#D4A017'],
  luteal: ['#9B6BB4', '#7B4B94', '#2E1A47'],
};

export default function MoonOrb({
  phase,
  progress,
  currentDay,
  cycleLength,
  size = 280,
}: MoonOrbProps) {
  const phaseInfo = PHASES[phase];
  const colors = ORB_GRADIENTS[phase];
  const glowColor = GLOW_COLORS[phase];

  // Calculate the ring segments
  const circumference = 2 * Math.PI * (size / 2 - 12);
  const progressOffset = circumference * (1 - progress);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Outer glow */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: size + 40,
          height: size + 40,
          background: `radial-gradient(circle, ${glowColor}, transparent 70%)`,
        }}
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Progress ring */}
      <svg className="absolute" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 12}
          fill="none"
          stroke="var(--luna-fill)"
          strokeWidth="3"
        />
        {/* Progress ring */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 12}
          fill="none"
          stroke={colors[0]}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progressOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: progressOffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        {/* Day markers */}
        {Array.from({ length: cycleLength }, (_, i) => {
          const angle = (i / cycleLength) * 360 - 90;
          const rad = (angle * Math.PI) / 180;
          const r = size / 2 - 12;
          const x = size / 2 + r * Math.cos(rad);
          const y = size / 2 + r * Math.sin(rad);
          const isActive = i + 1 <= currentDay;

          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i + 1 === currentDay ? 4 : 1.5}
              fill={isActive ? colors[0] : 'var(--luna-line)'}
              opacity={i + 1 === currentDay ? 1 : isActive ? 0.6 : 0.3}
            />
          );
        })}
      </svg>

      {/* Moon orb body */}
      <motion.div
        className="relative rounded-full overflow-hidden"
        style={{
          width: size * 0.7,
          height: size * 0.7,
          background: `radial-gradient(circle at 40% 35%, ${colors[0]}, ${colors[1]}, ${colors[2]})`,
          boxShadow: `0 0 60px ${glowColor}, inset 0 0 40px rgba(0,0,0,0.3)`,
        }}
        animate={{
          scale: [1, 1.02, 1],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Moon surface texture */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 65% 60%, rgba(255,255,255,0.15) 0%, transparent 40%), radial-gradient(circle at 50% 80%, rgba(0,0,0,0.2) 0%, transparent 40%)',
          }}
        />

        {/* Phase shadow overlay for moon phase effect */}
        {phase === 'menstrual' && (
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, transparent 20%, rgba(var(--luna-bg-rgb), 0.85) 45%, rgba(var(--luna-bg-rgb), 0.95) 100%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />
        )}
        {phase === 'follicular' && (
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, transparent 40%, rgba(var(--luna-bg-rgb), 0.7) 60%, rgba(var(--luna-bg-rgb), 0.9) 100%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />
        )}
        {phase === 'luteal' && (
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(var(--luna-bg-rgb), 0.9) 0%, rgba(var(--luna-bg-rgb), 0.7) 40%, transparent 60%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />
        )}

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <motion.span
            className="text-4xl mb-1"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            {phaseInfo.emoji}
          </motion.span>
          <span
            className="text-3xl font-bold"
            style={{
              color: phase === 'ovulation' ? '#1A1128' : '#E8E0F0',
              textShadow: '0 2px 10px rgba(0,0,0,0.5)',
            }}
          >
            Día {currentDay}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
