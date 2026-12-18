import { describe, expect, it } from 'vitest';
import { sortTrace, makeValues, type SortAlgorithm } from './sorting';

describe('sorting traces', () => {
  it.each<SortAlgorithm>(['bubble', 'insertion', 'merge', 'quick'])(
    '%s sorts without changing the source and produces replayable steps',
    (algorithm) => {
      for (const values of [[], [3], [3, 1, 2, 1], [1, 2, 3], [5, 4, 3, 2, 1]]) {
        const source = [...values];
        const frames = sortTrace(values, algorithm);
        expect(frames.at(-1)?.values).toEqual([...values].sort((a, b) => a - b));
        expect(values).toEqual(source);
        expect(frames.at(-1)?.sorted.length).toBe(values.length);
        expect(frames[0].comparisons).toBe(0);
        expect(frames[0].writes).toBe(0);
        expect(frames.every((frame) => frame.values.length === values.length)).toBe(true);
      }
    },
  );

  it('reports actual comparisons and array writes', () => {
    const last = sortTrace([3, 2, 1], 'bubble').at(-1)!;
    expect(last.comparisons).toBe(3);
    expect(last.writes).toBe(6);
    const sorted = sortTrace([1, 2, 3], 'bubble').at(-1)!;
    expect(sorted.comparisons).toBe(2);
    expect(sorted.writes).toBe(0);
  });

  it('generates reproducible, varied inputs', () => {
    expect(makeValues(24, 42)).toEqual(makeValues(24, 42));
    expect(makeValues(24, 42)).not.toEqual(makeValues(24, 43));
    expect(makeValues(24, 42)).toHaveLength(24);
  });
});
