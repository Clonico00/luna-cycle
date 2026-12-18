import { describe, it, expect } from 'vitest';
import { chunk, mapInBatches } from '@/lib/batch';

describe('batch', () => {
  it('splits a list into groups', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 3)).toEqual([]);
  });

  it('rejects a bad group size', () => {
    expect(() => chunk([1], 0)).toThrow(RangeError);
    expect(() => chunk([1], 1.5)).toThrow(RangeError);
  });

  it('never runs more than the allowed number at once', async () => {
    let running = 0;
    let peak = 0;
    const { results, skipped } = await mapInBatches([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
      running++;
      peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 5));
      running--;
      return n * 2;
    });
    expect(peak).toBeLessThanOrEqual(3);
    expect(skipped).toBe(0);
    expect(results.map((r) => (r.status === 'fulfilled' ? r.value : null))).toEqual([
      2, 4, 6, 8, 10, 12, 14,
    ]);
  });

  it('keeps going when one item fails', async () => {
    const { results } = await mapInBatches([1, 2, 3], 2, async (n) => {
      if (n === 2) throw new Error('boom');
      return n;
    });
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'rejected', 'fulfilled']);
  });

  it('stops starting new groups when told to and reports what was skipped', async () => {
    let calls = 0;
    const { skipped } = await mapInBatches(
      [1, 2, 3, 4, 5],
      2,
      async () => {
        calls++;
      },
      () => calls >= 2,
    );
    expect(calls).toBe(2);
    expect(skipped).toBe(3);
  });
});
