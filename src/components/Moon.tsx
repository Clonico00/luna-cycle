/**
 * @module Moon
 *
 * Still moon for a day of the cycle: a carbon disc with the lit part in
 * flour, thin outline. No glow, no animation.
 */

import { moonLitPath } from '@/lib/moon';

export interface MoonProps {
  day: number;
  cycleLength: number;
  size?: number;
  label?: string;
}

export default function Moon({ day, cycleLength, size = 224, label }: MoonProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-6 -6 212 212"
      role="img"
      aria-label={label ?? `Luna del día ${day} del ciclo`}
    >
      <circle cx="100" cy="100" r="100" fill="var(--luna-text)" />
      <path d={moonLitPath(day, cycleLength)} fill="var(--luna-bg)" />
      <circle cx="100" cy="100" r="100" fill="none" stroke="var(--luna-line)" strokeWidth="1" />
    </svg>
  );
}
