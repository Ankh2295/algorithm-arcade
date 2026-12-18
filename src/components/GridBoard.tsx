import { useRef, useState, type KeyboardEvent } from 'react';
import { Flag, Navigation, Diamond } from 'lucide-react';
import type { Board } from '../algorithms/pathfinding';

interface Props {
  board: Board;
  label: string;
  visited?: Set<number>;
  path?: Set<number>;
  current?: number;
  onCell?: (cell: number, first: boolean) => void;
  walkWithArrows?: boolean;
  disabled?: boolean;
}

export function GridBoard({
  board,
  label,
  visited = new Set(),
  path = new Set(),
  current,
  onCell,
  walkWithArrows = false,
  disabled = false,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const stroke = useRef(new Set<number>());
  const painting = useRef(false);
  const [focused, setFocused] = useState(board.start);

  const apply = (cell: number, first: boolean) => {
    if (disabled || !onCell || stroke.current.has(cell)) return;
    stroke.current.add(cell);
    onCell(cell, first);
  };

  const keyDown = (event: KeyboardEvent, cell: number) => {
    const origin = walkWithArrows && current !== undefined ? current : cell;
    const row = Math.floor(origin / board.cols);
    const col = origin % board.cols;
    const destination =
      event.key === 'ArrowUp'
        ? Math.max(0, row - 1) * board.cols + col
        : event.key === 'ArrowDown'
          ? Math.min(board.rows - 1, row + 1) * board.cols + col
          : event.key === 'ArrowLeft'
            ? row * board.cols + Math.max(0, col - 1)
            : event.key === 'ArrowRight'
              ? row * board.cols + Math.min(board.cols - 1, col + 1)
              : undefined;
    if (destination === undefined) return;
    event.preventDefault();
    if (walkWithArrows && (disabled || board.walls.has(destination))) return;
    ref.current?.querySelector<HTMLButtonElement>(`[data-cell="${destination}"]`)?.focus();
    if (walkWithArrows && !disabled && onCell) onCell(destination, true);
  };

  return (
    <div
      ref={ref}
      role="grid"
      aria-label={label}
      aria-rowcount={board.rows}
      aria-colcount={board.cols}
      className={`grid-board ${disabled ? 'is-locked' : ''}`}
      onPointerMove={(event) => {
        if (!painting.current) return;
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const button = target?.closest<HTMLButtonElement>('[data-cell]');
        if (button && ref.current?.contains(button)) apply(Number(button.dataset.cell), false);
      }}
      onPointerUp={() => (painting.current = false)}
      onPointerCancel={() => (painting.current = false)}
    >
      {Array.from({ length: board.rows }, (_, row) => (
        <div
          role="row"
          className="grid-row"
          key={row}
          style={{ gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: board.cols }, (_, col) => {
            const cell = row * board.cols + col;
            const kind =
              cell === board.start
                ? 'start'
                : cell === board.goal
                  ? 'goal'
                  : board.walls.has(cell)
                    ? 'wall'
                    : board.weights.has(cell)
                      ? 'weighted'
                      : 'empty';
            const state = path.has(cell) ? 'in-path' : visited.has(cell) ? 'visited' : '';
            return (
              <button
                key={cell}
                type="button"
                role="gridcell"
                aria-rowindex={row + 1}
                aria-colindex={col + 1}
                aria-label={`Row ${row + 1}, column ${col + 1}, ${kind}${current === cell ? ', current position' : ''}`}
                aria-disabled={disabled || !onCell}
                tabIndex={focused === cell ? 0 : -1}
                className={`cell ${kind} ${state} ${current === cell ? 'current' : ''}`}
                data-cell={cell}
                data-kind={kind}
                onFocus={() => setFocused(cell)}
                onKeyDown={(event) => keyDown(event, cell)}
                onPointerDown={(event) => {
                  if (event.button !== 0 || disabled || !onCell) return;
                  painting.current = true;
                  stroke.current = new Set();
                  ref.current?.setPointerCapture(event.pointerId);
                  apply(cell, true);
                }}
                onClick={(event) => {
                  if (event.detail === 0) {
                    stroke.current = new Set();
                    apply(cell, true);
                  }
                }}
              >
                {kind === 'start' && <Navigation aria-hidden="true" />}
                {kind === 'goal' && <Flag aria-hidden="true" />}
                {kind === 'weighted' && <Diamond aria-hidden="true" />}
                {current === cell && kind === 'empty' && <span className="player-dot" />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
