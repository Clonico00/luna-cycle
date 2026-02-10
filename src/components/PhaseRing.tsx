/**
 * @module PhaseRing
 *
 * Compact SVG donut ring showing all four cycle phases.
 *
 * The ring is divided proportionally (18%-25%-14%-43%)
 * to match typical phase durations.  The active phase arc
 * animates to a wider stroke width.
 *
 * Used on the Insights page above the phase card.
 */

'use client';

import { motion } from 'framer-motion';
import { CyclePhase } from '@/types';
import { PHASES } from '@/lib/constants';

/**
 * Props for the {@link PhaseRing} component.
 */
export interface PhaseRingProps {
  currentPhase: CyclePhase;
  className?: string;
}

const RING_PHASES: { phase: CyclePhase; startAngle: number; endAngle: number }[] = [
  { phase: 'menstrual', startAngle: -90, endAngle: -90 + 64 },    // ~18% of cycle
  { phase: 'follicular', startAngle: -90 + 64, endAngle: -90 + 154 },  // ~25%
  { phase: 'ovulation', startAngle: -90 + 154, endAngle: -90 + 206 },  // ~14%
  { phase: 'luteal', startAngle: -90 + 206, endAngle: -90 + 360 },     // ~43%
];

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

export default function PhaseRing({ currentPhase, className = '' }: PhaseRingProps) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = 80;

  return (
    <div className={`relative ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {RING_PHASES.map(({ phase, startAngle, endAngle }) => {
          const info = PHASES[phase];
          const isActive = currentPhase === phase;

          return (
            <motion.path
              key={phase}
              d={describeArc(cx, cy, r, startAngle + 90, endAngle + 90)}
              fill="none"
              stroke={info.color}
              strokeWidth={isActive ? 12 : 6}
              strokeLinecap="round"
              opacity={isActive ? 1 : 0.3}
              initial={{ strokeWidth: 6, opacity: 0.3 }}
              animate={{
                strokeWidth: isActive ? 12 : 6,
                opacity: isActive ? 1 : 0.3,
              }}
              transition={{ duration: 0.5 }}
            />
          );
        })}
      </svg>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl">{PHASES[currentPhase].emoji}</span>
        <span className="text-xs text-luna-text-muted mt-1">{PHASES[currentPhase].name}</span>
      </div>
    </div>
  );
}
