import { seededRandom } from './random';

export type Algorithm = 'bfs' | 'dijkstra' | 'astar';
export interface Board {
  rows: number;
  cols: number;
  start: number;
  goal: number;
  walls: Set<number>;
  weights: Set<number>;
}
export interface SearchResult {
  visited: number[];
  path: number[];
  cost: number | null;
}

export function createBoard(rows: number, cols: number, start: number, goal: number): Board {
  if (
    !Number.isInteger(rows) ||
    !Number.isInteger(cols) ||
    rows < 1 ||
    cols < 1 ||
    rows * cols > 10000 ||
    ![start, goal].every((cell) => Number.isInteger(cell) && cell >= 0 && cell < rows * cols)
  ) {
    throw new Error('Board dimensions and endpoints must be valid grid positions.');
  }
  return { rows, cols, start, goal, walls: new Set(), weights: new Set() };
}

export function neighbors(cell: number, board: Board): number[] {
  const row = Math.floor(cell / board.cols);
  const col = cell % board.cols;
  return [
    ...(row > 0 ? [cell - board.cols] : []),
    ...(col < board.cols - 1 ? [cell + 1] : []),
    ...(row < board.rows - 1 ? [cell + board.cols] : []),
    ...(col > 0 ? [cell - 1] : []),
  ];
}

class MinHeap {
  private items: { cell: number; priority: number; order: number }[] = [];
  private sequence = 0;

  private before(a: (typeof this.items)[number], b: (typeof this.items)[number]) {
    return a.priority < b.priority || (a.priority === b.priority && a.order < b.order);
  }

  push(cell: number, priority: number) {
    this.items.push({ cell, priority, order: this.sequence++ });
    let index = this.items.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!this.before(this.items[index], this.items[parent])) break;
      [this.items[index], this.items[parent]] = [this.items[parent], this.items[index]];
      index = parent;
    }
  }

  pop(): number | undefined {
    if (!this.items.length) return undefined;
    const first = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length) {
      this.items[0] = last;
      let index = 0;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        let next = index;
        if (left < this.items.length && this.before(this.items[left], this.items[next]))
          next = left;
        if (right < this.items.length && this.before(this.items[right], this.items[next]))
          next = right;
        if (next === index) break;
        [this.items[index], this.items[next]] = [this.items[next], this.items[index]];
        index = next;
      }
    }
    return first.cell;
  }
}

export function search(board: Board, algorithm: Algorithm): SearchResult {
  createBoard(board.rows, board.cols, board.start, board.goal);
  if (
    board.walls.has(board.start) ||
    board.walls.has(board.goal) ||
    [...board.walls, ...board.weights].some(
      (cell) => !Number.isInteger(cell) || cell < 0 || cell >= board.rows * board.cols,
    )
  ) {
    throw new Error('Walls and terrain must be in bounds; endpoints cannot be walls.');
  }
  const distances = new Map<number, number>([[board.start, 0]]);
  const parents = new Map<number, number>();
  const visited: number[] = [];
  const settled = new Set<number>();
  const queue = [board.start];
  let head = 0;
  const heap = new MinHeap();
  heap.push(board.start, 0);
  const heuristic = (cell: number) =>
    Math.abs(Math.floor(cell / board.cols) - Math.floor(board.goal / board.cols)) +
    Math.abs((cell % board.cols) - (board.goal % board.cols));

  while (true) {
    const current = algorithm === 'bfs' ? queue[head++] : heap.pop();
    if (current === undefined) break;
    if (settled.has(current)) continue;
    settled.add(current);
    visited.push(current);
    if (current === board.goal) {
      const path = [current];
      while (path[0] !== board.start) path.unshift(parents.get(path[0])!);
      return {
        visited,
        path,
        cost: path.slice(1).reduce((sum, cell) => sum + (board.weights.has(cell) ? 5 : 1), 0),
      };
    }
    for (const next of neighbors(current, board)) {
      if (board.walls.has(next) || settled.has(next)) continue;
      const distance = distances.get(current)! + (board.weights.has(next) ? 5 : 1);
      if (
        algorithm === 'bfs' ? distances.has(next) : distance >= (distances.get(next) ?? Infinity)
      ) {
        continue;
      }
      distances.set(next, distance);
      parents.set(next, current);
      if (algorithm === 'bfs') queue.push(next);
      else heap.push(next, distance + (algorithm === 'astar' ? heuristic(next) : 0));
    }
  }
  return { visited, path: [], cost: null };
}

export function generateMaze(board: Board, seed: number): Board {
  if (board.rows < 3 || board.cols < 3 || board.rows % 2 === 0 || board.cols % 2 === 0) {
    throw new Error('Maze dimensions must be odd and at least three.');
  }
  const random = seededRandom(seed);
  const walls = new Set(Array.from({ length: board.rows * board.cols }, (_, cell) => cell));
  const stack = [board.cols + 1];
  walls.delete(stack[0]);
  while (stack.length) {
    const current = stack.at(-1)!;
    const row = Math.floor(current / board.cols);
    const col = current % board.cols;
    const options = [
      ...(row > 2 ? [current - 2 * board.cols] : []),
      ...(col < board.cols - 3 ? [current + 2] : []),
      ...(row < board.rows - 3 ? [current + 2 * board.cols] : []),
      ...(col > 2 ? [current - 2] : []),
    ].filter((cell) => walls.has(cell));
    if (!options.length) {
      stack.pop();
      continue;
    }
    const next = options[Math.floor(random() * options.length)];
    walls.delete((current + next) / 2);
    walls.delete(next);
    stack.push(next);
  }
  // Connect arbitrary endpoints to the carved odd-coordinate lattice.
  for (const endpoint of [board.start, board.goal]) {
    let row = Math.floor(endpoint / board.cols);
    let col = endpoint % board.cols;
    walls.delete(endpoint);
    const targetRow = Math.max(1, Math.min(board.rows - 2, row % 2 ? row : row - 1));
    const targetCol = Math.max(1, Math.min(board.cols - 2, col % 2 ? col : col - 1));
    while (row !== targetRow) {
      row += Math.sign(targetRow - row);
      walls.delete(row * board.cols + col);
    }
    while (col !== targetCol) {
      col += Math.sign(targetCol - col);
      walls.delete(row * board.cols + col);
    }
  }
  return { ...board, walls, weights: new Set() };
}
