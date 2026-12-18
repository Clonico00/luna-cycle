/**
 * @module batch
 *
 * Small helpers to process long lists in bounded groups, so a daily job does
 * not hit URL-length limits, row limits or open thousands of requests at once.
 */

/** Split a list into consecutive groups of at most `size` items. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be a positive integer');
  const groups: T[][] = [];
  for (let i = 0; i < items.length; i += size) groups.push(items.slice(i, i + size));
  return groups;
}

/**
 * Run `worker` over `items`, `concurrency` at a time. A failing worker never
 * stops the others: its error is returned in place of a value.
 * Stops starting new groups once `shouldStop()` returns true and reports how
 * many items were left untouched.
 */
export async function mapInBatches<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T) => Promise<R>,
  shouldStop: () => boolean = () => false,
): Promise<{ results: PromiseSettledResult<R>[]; skipped: number }> {
  const results: PromiseSettledResult<R>[] = [];
  let done = 0;
  for (const group of chunk(items, concurrency)) {
    if (shouldStop()) break;
    results.push(...(await Promise.allSettled(group.map(worker))));
    done += group.length;
  }
  return { results, skipped: items.length - done };
}
