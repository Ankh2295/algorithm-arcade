import { seededRandom } from './random';

export type SortAlgorithm = 'bubble' | 'insertion' | 'merge' | 'quick';
export interface SortFrame {
  values: number[];
  active: number[];
  sorted: number[];
  comparisons: number;
  writes: number;
}

export function makeValues(count: number, seed: number): number[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => 10 + Math.floor(random() * 90));
}

export function sortTrace(input: number[], algorithm: SortAlgorithm): SortFrame[] {
  const values = [...input];
  let comparisons = 0;
  let writes = 0;
  const frames: SortFrame[] = [];
  const frame = (active: number[] = [], sorted: number[] = []) =>
    frames.push({ values: [...values], active, sorted, comparisons, writes });
  const compare = (a: number, b: number) => {
    comparisons++;
    frame([a, b]);
    return values[a] - values[b];
  };
  const swap = (a: number, b: number) => {
    if (a === b) return;
    [values[a], values[b]] = [values[b], values[a]];
    writes += 2;
    frame([a, b]);
  };
  frame();
  if (algorithm === 'bubble') {
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false;
      for (let index = 0; index < end; index++) {
        if (compare(index, index + 1) > 0) {
          swap(index, index + 1);
          changed = true;
        }
      }
      if (!changed) break;
    }
  } else if (algorithm === 'insertion') {
    for (let index = 1; index < values.length; index++) {
      let cursor = index;
      while (cursor > 0 && compare(cursor - 1, cursor) > 0) {
        swap(cursor - 1, cursor);
        cursor--;
      }
    }
  } else if (algorithm === 'quick') {
    const quick = (low: number, high: number) => {
      if (low >= high) return;
      let boundary = low;
      for (let index = low; index < high; index++) {
        if (compare(index, high) < 0) swap(boundary++, index);
      }
      swap(boundary, high);
      quick(low, boundary - 1);
      quick(boundary + 1, high);
    };
    quick(0, values.length - 1);
  } else {
    const merge = (low: number, high: number) => {
      if (high - low <= 1) return;
      const mid = Math.floor((low + high) / 2);
      merge(low, mid);
      merge(mid, high);
      let left = low;
      let right = mid;
      const merged: number[] = [];
      while (left < mid && right < high) {
        merged.push(compare(left, right) <= 0 ? values[left++] : values[right++]);
      }
      merged.push(...values.slice(left, mid), ...values.slice(right, high));
      merged.forEach((value, offset) => {
        values[low + offset] = value;
        writes++;
        frame([low + offset]);
      });
    };
    merge(0, values.length);
  }
  frame(
    [],
    values.map((_, index) => index),
  );
  return frames;
}
