/**
 * @module moon
 *
 * Moon drawing for a day of the cycle. Day 1 is the new moon, the middle of
 * the cycle the full moon, and the lit side moves right while waxing and left
 * while waning. Everything is plain SVG path maths so it is easy to test.
 */

/** Angle of the moon, in radians, for a cycle day (0 = new, π = full). */
function moonAngle(day: number, cycleLength: number): number {
  const d = Math.min(Math.max(day, 1), cycleLength);
  return (2 * Math.PI * (d - 1)) / cycleLength;
}

/**
 * SVG path (in a 200 × 200 box) of the lit part of the moon.
 * Draw a dark disc first and this path over it in the light colour.
 */
export function moonLitPath(day: number, cycleLength: number): string {
  const angle = moonAngle(day, cycleLength);
  const c = Math.cos(angle);
  const waxing = angle <= Math.PI;
  const rx = (Math.abs(c) * 100).toFixed(1);
  // The terminator bulges toward the lit side for a crescent and away from it for a gibbous moon.
  const sweep = waxing ? (c > 0 ? 0 : 1) : c > 0 ? 1 : 0;
  const outer = waxing ? 'A100 100 0 0 1 100 200' : 'A100 100 0 0 0 100 200';
  return `M100 0 ${outer} A${rx} 100 0 0 ${sweep} 100 0 Z`;
}

/** Fraction of the disc that is lit, from 0 (new) to 1 (full). */
export function moonIllumination(day: number, cycleLength: number): number {
  return (1 - Math.cos(moonAngle(day, cycleLength))) / 2;
}
