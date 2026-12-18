import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Lightbulb,
  RotateCcw,
  Trophy,
  Undo2,
} from 'lucide-react';
import {
  dailyChallenge,
  PROGRESS_KEY,
  readProgress,
  recordWin,
  validateRoute,
} from '../algorithms/challenge';
import { neighbors, search } from '../algorithms/pathfinding';
import { GridBoard } from '../components/GridBoard';
import { LabNotes } from '../components/LabNotes';

function isStorageError(error: unknown): boolean {
  return (
    error instanceof DOMException && ['SecurityError', 'QuotaExceededError'].includes(error.name)
  );
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const progress = readProgress(raw);
    const invalid = raw && raw.trim() !== '{}' && !Object.keys(progress).length;
    return { progress, notice: invalid ? 'Saved progress was invalid and has been reset.' : '' };
  } catch (error) {
    if (!isStorageError(error)) throw error;
    return {
      progress: {},
      notice: 'Progress cannot be saved in this browser. You can still play.',
    };
  }
}

export function DailyLab() {
  const [{ date, board }] = useState(() => dailyChallenge());
  const [saved, setSaved] = useState(loadProgress);
  const [route, setRoute] = useState([board.start]);
  const [hint, setHint] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [hints, setHints] = useState(0);
  const current = route.at(-1)!;
  const won = validateRoute(board, route);
  const optimal = search(board, 'bfs').path.length - 1;
  const best = saved.progress[date];

  const move = (cell: number) => {
    if (won) return;
    if (board.walls.has(cell) || !neighbors(current, board).includes(cell)) {
      setMessage('Choose an open cell directly beside your current position.');
      return;
    }
    setHint(null);
    setMessage('');
    const previous = route.indexOf(cell);
    const next = previous >= 0 ? route.slice(0, previous + 1) : [...route, cell];
    setRoute(next);
    if (validateRoute(board, next)) {
      const progress = recordWin(saved.progress, date, next.length - 1);
      let notice = saved.notice;
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
      } catch (error) {
        if (!isStorageError(error)) throw error;
        notice =
          'Progress cannot be saved in this browser. Your result will last for this visit only.';
      }
      setSaved({ progress, notice });
    }
  };

  return (
    <div className="lab-layout">
      <section className="workspace daily-workspace" aria-label="Daily challenge">
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">03 / A LITTLE DAILY DISCOVERY</span>
            <h2>One maze. A fresh perspective.</h2>
          </div>
          <span className="date-badge">{date} · UTC</span>
        </div>
        <div className={`daily-banner ${won ? 'won' : ''}`}>
          <div className="daily-icon">
            <Trophy size={22} />
          </div>
          <div>
            <h3 data-testid="challenge-status" aria-live="polite">
              {won ? 'Beautifully solved.' : 'You’re the algorithm today.'}
            </h3>
            <p>
              {won
                ? `${route.length - 1} moves · ${hints} hints used · Come back for a new puzzle tomorrow.`
                : 'Find your way from the arrow to the flag. Click adjacent cells or use the arrow keys.'}
            </p>
          </div>
          <span className="small-badge">{won ? 'COMPLETE' : 'DAILY MAZE'}</span>
        </div>
        {saved.notice && (
          <p className="storage-notice" role="status">
            {saved.notice}
          </p>
        )}
        <div className="board-stage daily-stage">
          <GridBoard
            board={board}
            label="Daily challenge board"
            path={new Set([...route, ...(hint === null ? [] : [hint])])}
            current={current}
            onCell={move}
            walkWithArrows
            disabled={won}
          />
          <div className="board-caption">
            <span>
              {message ||
                (hint === null
                  ? 'Retrace a step to undo. There’s no timer. Take your time.'
                  : `Hint: try row ${Math.floor(hint / board.cols) + 1}, column ${(hint % board.cols) + 1}.`)}
            </span>
          </div>
        </div>
        <div className="daily-controls">
          <div className="playback-actions">
            <button
              className="button"
              disabled={won || route.length === 1}
              onClick={() => {
                setRoute(route.slice(0, -1));
                setHint(null);
              }}
            >
              <Undo2 size={15} /> Undo
            </button>
            <button
              className="button"
              disabled={won}
              onClick={() => {
                const next = search({ ...board, start: current }, 'bfs').path[1];
                setHint(next ?? null);
                setHints((count) => count + 1);
              }}
            >
              <Lightbulb size={15} /> Hint
            </button>
            <button
              className="button icon-button"
              aria-label="Restart daily puzzle"
              title="Restart daily puzzle"
              onClick={() => {
                setRoute([board.start]);
                setHint(null);
                setHints(0);
                setMessage('');
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div className="direction-pad" aria-label="Movement controls">
            {[
              {
                label: 'Move left',
                cell: current % board.cols ? current - 1 : -1,
                icon: ArrowLeft,
              },
              { label: 'Move up', cell: current - board.cols, icon: ArrowUp },
              { label: 'Move down', cell: current + board.cols, icon: ArrowDown },
              {
                label: 'Move right',
                cell: current % board.cols < board.cols - 1 ? current + 1 : -1,
                icon: ArrowRight,
              },
            ].map(({ label, cell, icon: Icon }) => (
              <button
                key={label}
                className="button icon-button"
                aria-label={label}
                disabled={
                  won || cell < 0 || cell >= board.rows * board.cols || board.walls.has(cell)
                }
                onClick={() => move(cell)}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>
        <div className="metrics-strip">
          <div>
            <span>YOUR ROUTE</span>
            <strong>{route.length - 1}</strong>
            <small>moves from the start</small>
          </div>
          <div>
            <span>DAILY BEST</span>
            <strong className="daily-best" data-testid="daily-best">
              {best ? `${best} moves` : '—'}
            </strong>
            <small>saved on this device</small>
          </div>
          <div>
            <span>PUZZLES SOLVED</span>
            <strong>{Object.keys(saved.progress).length}</strong>
            <small>keep the curiosity going</small>
          </div>
        </div>
      </section>
      <LabNotes
        eyebrow="THE DAILY RITUAL"
        name="Follow your curiosity"
        badge="NO TIMER"
        description="No leaderboard. No pressure. Just you, a maze, and a little bit of problem-solving. Everyone gets the same puzzle for the same UTC date."
        time="Your own pace"
        space="Room to think"
        code={[
          'observe the maze',
          'choose your next step',
          'if you hit a dead end:',
          '  retrace your steps',
          'try a different direction',
          'repeat until the flag',
        ]}
        tip={
          <>
            You’re doing depth-first search when you explore a corridor and backtrack at a dead end.
            You might already think like an algorithm.
          </>
        }
      >
        <div className="challenge-rules">
          <h4>A few ground rules</h4>
          <p>
            Move up, down, left, or right. Walls are off limits. The shortest route is {optimal}{' '}
            moves. Hints are welcome.
          </p>
          <p>
            Progress is stored only in this browser. A new puzzle arrives at 00:00 UTC; reload to
            load the new day.
          </p>
        </div>
      </LabNotes>
    </div>
  );
}
