import { useRef, useState } from 'react';
import { BrickWall, Diamond, Eraser, Flag, Navigation, Shuffle, Swords } from 'lucide-react';
import {
  createBoard,
  generateMaze,
  search,
  type Algorithm,
  type Board,
} from '../algorithms/pathfinding';
import { GridBoard } from '../components/GridBoard';
import { LabNotes } from '../components/LabNotes';
import { PlaybackControls } from '../components/PlaybackControls';
import { usePlayback } from '../components/usePlayback';
import { pathfindingInfo } from './pathfindingInfo';

type Tool = 'wall' | 'weight' | 'erase' | 'start' | 'goal';
const algorithms: Algorithm[] = ['astar', 'dijkstra', 'bfs'];
const tools = [
  { id: 'wall', name: 'Wall', icon: BrickWall },
  { id: 'weight', name: 'Weight', icon: Diamond },
  { id: 'erase', name: 'Erase', icon: Eraser },
  { id: 'start', name: 'Start', icon: Navigation },
  { id: 'goal', name: 'Goal', icon: Flag },
] as const;

function demoBoard(): Board {
  const board = createBoard(17, 31, 220, 244);
  for (let row = 3; row < 14; row++) {
    if (row !== 10) board.walls.add(row * 31 + 11);
    if (row !== 5) board.walls.add(row * 31 + 20);
  }
  return board;
}

export function PathfindingLab() {
  const [board, setBoard] = useState(demoBoard);
  const [algorithm, setAlgorithm] = useState<Algorithm>('astar');
  const [tool, setTool] = useState<Tool>('wall');
  const [race, setRace] = useState(false);
  const [results, setResults] = useState<ReturnType<typeof search>[]>([]);
  const paintOn = useRef(true);
  const [mazeSeed, setMazeSeed] = useState(42);
  const length = Math.max(
    1,
    ...results.map((result) => result.visited.length + result.path.length),
  );
  const playback = usePlayback(length);
  const complete = results.length > 0 && playback.frame >= length - 1;
  const info = pathfindingInfo[algorithm];

  const clearResults = () => {
    playback.reset();
    setResults([]);
  };
  const edit = (cell: number, first: boolean) => {
    clearResults();
    setBoard((previous) => {
      if (tool === 'start' || tool === 'goal') {
        if (cell === previous.start || cell === previous.goal) return previous;
        const walls = new Set(previous.walls);
        const weights = new Set(previous.weights);
        walls.delete(cell);
        weights.delete(cell);
        return { ...previous, [tool]: cell, walls, weights };
      }
      if (cell === previous.start || cell === previous.goal) return previous;
      const walls = new Set(previous.walls);
      const weights = new Set(previous.weights);
      if (first) paintOn.current = !(tool === 'wall' ? walls : weights).has(cell);
      walls.delete(cell);
      weights.delete(cell);
      if (tool !== 'erase' && paintOn.current) (tool === 'wall' ? walls : weights).add(cell);
      return { ...previous, walls, weights };
    });
  };
  const run = () => {
    const next = (race ? algorithms : [algorithm]).map((selected) => search(board, selected));
    setResults(next);
    playback.start(
      Math.max(...next.map((result) => result.visited.length + result.path.length)) - 1,
    );
  };
  const status = !results.length
    ? 'Ready to explore'
    : complete
      ? race
        ? 'Race complete'
        : results[0].path.length
          ? 'Route found'
          : 'No route found'
      : playback.playing
        ? 'Finding a way'
        : 'Paused';
  const primary = results[0];
  const visibleSteps = primary ? Math.min(playback.frame + 1, primary.visited.length) : 0;

  return (
    <div className="lab-layout">
      <section className="workspace" aria-label="Pathfinding lab">
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">01 / EXPLORE THE POSSIBILITIES</span>
            <h2>Every great route starts somewhere.</h2>
          </div>
          <span className={`live-status ${complete ? 'is-complete' : ''}`}>
            <span />
            <span data-testid="run-status" aria-live="polite">
              {status}
            </span>
          </span>
        </div>
        <div className="algorithm-toolbar">
          <div className="segmented" aria-label="Pathfinding algorithm">
            {algorithms.map((id) => (
              <button
                key={id}
                aria-pressed={algorithm === id}
                disabled={race}
                onClick={() => {
                  clearResults();
                  setAlgorithm(id);
                }}
              >
                {pathfindingInfo[id].name}
              </button>
            ))}
          </div>
          <button
            className={`button subtle ${race ? 'selected' : ''}`}
            aria-pressed={race}
            aria-label="Race mode"
            onClick={() => {
              clearResults();
              setRace(!race);
            }}
          >
            <Swords size={15} /> Race mode
          </button>
        </div>
        <div className="board-tools">
          <div className="drawing-tools" aria-label="Drawing tools">
            {tools.map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                className={tool === id ? 'active' : ''}
                aria-pressed={tool === id}
                onClick={() => setTool(id)}
              >
                <Icon size={14} /> <span>{name}</span>
              </button>
            ))}
          </div>
          <div className="board-actions">
            <button
              className="text-button"
              onClick={() => {
                clearResults();
                setBoard(generateMaze(board, mazeSeed));
                setMazeSeed((seed) => seed + 1);
              }}
            >
              <Shuffle size={13} /> Generate maze
            </button>
            <button
              className="text-button"
              onClick={() => {
                clearResults();
                setBoard(createBoard(board.rows, board.cols, board.start, board.goal));
              }}
            >
              Clear board
            </button>
          </div>
        </div>
        <div className={`board-stage ${race ? 'race-stage' : ''}`}>
          {(race ? algorithms : [algorithm]).map((selected, index) => {
            const result = results[index];
            const visited = new Set(result?.visited.slice(0, playback.frame + 1));
            const path = new Set(
              result?.path.slice(0, Math.max(0, playback.frame + 1 - result.visited.length)),
            );
            const done = result && playback.frame >= result.visited.length + result.path.length - 1;
            return (
              <div className="board-wrap" key={selected}>
                {race && (
                  <div className="race-label">
                    <strong>{pathfindingInfo[selected].name}</strong>
                    <span>
                      {visited.size} explored
                      {done
                        ? ` · ${result.cost === null ? 'No route' : `cost ${result.cost}`}`
                        : ''}
                    </span>
                  </div>
                )}
                <GridBoard
                  board={board}
                  label={
                    race ? `${pathfindingInfo[selected].name} race board` : 'Pathfinding board'
                  }
                  visited={visited}
                  path={path}
                  onCell={edit}
                  disabled={playback.playing}
                />
              </div>
            );
          })}
          <div className="board-caption">
            <span>Click or drag to draw. Your curiosity sets the course.</span>
            <span className="keyboard-hint">Arrow keys + Enter to edit</span>
          </div>
        </div>
        <div className="board-legend">
          <span>
            <i className="legend-start" /> Start
          </span>
          <span>
            <i className="legend-goal" /> Goal
          </span>
          <span>
            <i className="legend-wall" /> Wall
          </span>
          <span>
            <i className="legend-weight" /> Weight · 5 cost
          </span>
          <span>
            <i className="legend-visited" /> Explored
          </span>
          <span>
            <i className="legend-path" /> Route
          </span>
        </div>
        <PlaybackControls
          playback={playback}
          hasRun={results.length > 0}
          complete={complete}
          onRun={run}
          onReset={clearResults}
        />
        <div className="metrics-strip">
          <div>
            <span>CELLS EXPLORED</span>
            <strong data-testid="step-count">{visibleSteps}</strong>
            <small>search steps, not time</small>
          </div>
          <div>
            <span>ROUTE LENGTH</span>
            <strong>{complete && primary?.path.length ? primary.path.length - 1 : '—'}</strong>
            <small>moves to the goal</small>
          </div>
          <div>
            <span>TOTAL COST</span>
            <strong data-testid="path-cost">{complete ? (primary?.cost ?? '—') : '—'}</strong>
            <small>terrain taken into account</small>
          </div>
        </div>
      </section>
      <LabNotes
        name={info.name}
        badge={algorithm === 'bfs' ? 'UNWEIGHTED' : 'OPTIMAL'}
        description={info.description}
        time={info.time}
        space="O(V)"
        code={info.code}
        tip={
          <>
            Add weighted terrain, then race all three. The fewest steps and the cheapest route
            aren’t always the same thing.
          </>
        }
      >
        <p className="notes-footnote">
          V = cells, E = connections. Four-way movement. A* uses Manhattan distance and a binary
          heap. Race mode compares expansion steps, not wall-clock performance.
        </p>
      </LabNotes>
    </div>
  );
}
