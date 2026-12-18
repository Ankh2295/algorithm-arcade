import { useMemo, useState } from 'react';
import { ArrowDownUp, Shuffle } from 'lucide-react';
import { makeValues, sortTrace, type SortAlgorithm } from '../algorithms/sorting';
import { PlaybackControls } from '../components/PlaybackControls';
import { LabNotes } from '../components/LabNotes';
import { usePlayback } from '../components/usePlayback';

const sortingInfo: Record<
  SortAlgorithm,
  { name: string; time: string; space: string; badge: string; description: string; code: string[] }
> = {
  bubble: {
    name: 'Bubble sort',
    time: 'O(n²)',
    space: 'O(1)',
    badge: 'STABLE',
    description:
      'Small swaps, steady progress. Compare neighbors and swap the ones out of order. Each pass floats the largest remaining value to the end.',
    code: [
      'for end from n - 1 to 1:',
      '  changed = false',
      '  for i from 0 to end - 1:',
      '    if a[i] > a[i + 1]:',
      '      swap(a[i], a[i + 1])',
      '      changed = true',
      '  if not changed: break',
    ],
  },
  insertion: {
    name: 'Insertion sort',
    time: 'O(n²)',
    space: 'O(1)',
    badge: 'STABLE',
    description:
      'Think of sorting a hand of cards. Pick the next value, then move it left until it finds its place. Especially good on nearly sorted data.',
    code: [
      'for i from 1 to n - 1:',
      '  j = i',
      '  while j > 0:',
      '    if a[j - 1] <= a[j]: break',
      '    swap(a[j - 1], a[j])',
      '    j = j - 1',
    ],
  },
  merge: {
    name: 'Merge sort',
    time: 'O(n log n)',
    space: 'O(n)',
    badge: 'STABLE',
    description:
      'Divide, sort, reunite. Break the array into smaller halves, then merge the sorted pieces. Predictable performance, with a little extra memory.',
    code: [
      'sort(left half)',
      'sort(right half)',
      'while both halves have values:',
      '  take the smaller front value',
      'append remaining values',
      'write merged values back',
    ],
  },
  quick: {
    name: 'Quick sort',
    time: 'O(n²) worst',
    space: 'O(n) worst',
    badge: 'IN PLACE',
    description:
      'Pick a pivot and take sides. Put smaller values on the left, larger ones on the right, and repeat. This version uses the last element as its pivot.',
    code: [
      'pivot = a[high]',
      'boundary = low',
      'for i from low to high - 1:',
      '  if a[i] < pivot:',
      '    swap(a[i], a[boundary++])',
      'swap(a[boundary], a[high])',
      'sort both sides of boundary',
    ],
  },
};

export function SortingLab() {
  const [seed, setSeed] = useState(73);
  const [size, setSize] = useState(32);
  const [pattern, setPattern] = useState('random');
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('merge');
  const [compareAlgorithm, setCompareAlgorithm] = useState<SortAlgorithm>('bubble');
  const [compare, setCompare] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const values = useMemo(() => {
    const data = makeValues(size, seed);
    if (pattern === 'reversed') return data.sort((a, b) => b - a);
    if (pattern === 'sorted') return data.sort((a, b) => a - b);
    if (pattern === 'few-unique') return data.map((value) => Math.ceil(value / 25) * 25);
    return data;
  }, [seed, size, pattern]);
  const traces = useMemo(
    () =>
      (compare ? [algorithm, compareAlgorithm] : [algorithm]).map((id) => sortTrace(values, id)),
    [values, algorithm, compareAlgorithm, compare],
  );
  const length = Math.max(...traces.map((trace) => trace.length));
  const playback = usePlayback(length);
  const complete = hasRun && playback.frame === length - 1;
  const reset = () => {
    playback.reset();
    setHasRun(false);
  };
  const info = sortingInfo[algorithm];
  const current = traces[0][hasRun ? Math.min(playback.frame, traces[0].length - 1) : 0];

  return (
    <div className="lab-layout">
      <section className="workspace" aria-label="Sorting lab">
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">02 / FIND ORDER IN THE CHAOS</span>
            <h2>Same numbers. Different ways to get there.</h2>
          </div>
          <span className={`live-status ${complete ? 'is-complete' : ''}`}>
            <span />
            <span data-testid="run-status" aria-live="polite">
              {complete
                ? 'Sorting complete'
                : playback.playing
                  ? 'Making sense of it'
                  : hasRun
                    ? 'Paused'
                    : 'Ready to explore'}
            </span>
          </span>
        </div>
        <div className="algorithm-toolbar">
          <label className="select-label">
            Algorithm
            <select
              aria-label="Sorting algorithm"
              value={algorithm}
              onChange={(event) => {
                reset();
                setAlgorithm(event.target.value as SortAlgorithm);
              }}
            >
              {Object.entries(sortingInfo).map(([id, details]) => (
                <option key={id} value={id}>
                  {details.name}
                </option>
              ))}
            </select>
          </label>
          <button
            className={`button subtle ${compare ? 'selected' : ''}`}
            aria-label="Compare algorithms"
            aria-pressed={compare}
            onClick={() => {
              reset();
              setCompare(!compare);
            }}
          >
            <ArrowDownUp size={15} /> Compare algorithms
          </button>
        </div>
        <div className="board-tools sorting-tools">
          <label className="select-label">
            Input
            <select
              aria-label="Input pattern"
              value={pattern}
              onChange={(event) => {
                reset();
                setPattern(event.target.value);
              }}
            >
              <option value="random">Random</option>
              <option value="reversed">Reversed</option>
              <option value="sorted">Already sorted</option>
              <option value="few-unique">Few unique values</option>
            </select>
          </label>
          <label className="select-label">
            Bars
            <select
              aria-label="Array size"
              value={size}
              onChange={(event) => {
                reset();
                setSize(Number(event.target.value));
              }}
            >
              {[16, 32, 48, 64].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          <button
            className="text-button"
            onClick={() => {
              reset();
              setSeed((value) => value + 1);
            }}
          >
            <Shuffle size={13} /> Shuffle
          </button>
        </div>
        <div className={`sorting-stage ${compare ? 'is-comparing' : ''}`}>
          {traces.map((trace, index) => {
            const frame = trace[hasRun ? Math.min(playback.frame, trace.length - 1) : 0];
            const selected = index === 0 ? algorithm : compareAlgorithm;
            return (
              <div className="sort-pane" key={index}>
                <div className="sort-pane-label">
                  {index === 0 ? (
                    <strong>{info.name}</strong>
                  ) : (
                    <select
                      aria-label="Comparison algorithm"
                      value={compareAlgorithm}
                      onChange={(event) => {
                        reset();
                        setCompareAlgorithm(event.target.value as SortAlgorithm);
                      }}
                    >
                      {Object.entries(sortingInfo).map(([id, details]) => (
                        <option key={id} value={id}>
                          {details.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <span>
                    {frame.comparisons} comparisons · {frame.writes} writes
                  </span>
                </div>
                <div
                  className="sort-chart"
                  data-testid="sort-chart"
                  data-values={JSON.stringify(frame.values)}
                  role="img"
                  aria-label={`${sortingInfo[selected].name}: ${frame.values.join(', ')}`}
                >
                  {frame.values.map((value, bar) => (
                    <div
                      className={`sort-bar ${frame.active.includes(bar) ? 'is-active' : ''} ${frame.sorted.includes(bar) ? 'is-sorted' : ''}`}
                      key={bar}
                      style={{ height: `${value}%` }}
                    >
                      {size <= 32 && <span>{value}</span>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          <div className="board-caption">
            <span>
              {compare
                ? 'Identical input. One recorded operation per playback step.'
                : 'Watch the pattern emerge, one operation at a time.'}
            </span>
          </div>
        </div>
        <div className="board-legend">
          <span>
            <i className="legend-visited" /> Unsorted
          </span>
          <span>
            <i className="legend-path" /> Comparing / writing
          </span>
          <span>
            <i className="legend-start" /> Sorted
          </span>
        </div>
        <PlaybackControls
          playback={playback}
          hasRun={hasRun}
          complete={complete}
          onRun={() => {
            setHasRun(true);
            playback.start(length - 1);
          }}
          onReset={reset}
        />
        <div className="metrics-strip">
          <div>
            <span>COMPARISONS</span>
            <strong>{current.comparisons}</strong>
            <small>value-to-value checks</small>
          </div>
          <div>
            <span>ARRAY WRITES</span>
            <strong>{current.writes}</strong>
            <small>one swap = two writes</small>
          </div>
          <div>
            <span>ARRAY SIZE</span>
            <strong>{values.length}</strong>
            <small>same input for both algorithms</small>
          </div>
        </div>
      </section>
      <LabNotes
        name={info.name}
        badge={info.badge}
        description={info.description}
        time={info.time}
        space={info.space}
        code={info.code}
        tip={
          <>
            Try already sorted input with bubble sort. Now switch to quick sort. A good starting
            point can be one algorithm’s worst case.
          </>
        }
      >
        <p className="notes-footnote">
          Complexity describes the algorithm, excluding visualization snapshots. Comparisons and
          writes are measured, not estimated. Merge sort also uses an auxiliary array.
        </p>
      </LabNotes>
    </div>
  );
}
