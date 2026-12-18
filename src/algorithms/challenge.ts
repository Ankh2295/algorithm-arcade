import { createBoard, generateMaze, neighbors, type Board } from './pathfinding';
import { hashSeed } from './random';

export type Progress = Record<string, number>;
export const PROGRESS_KEY = 'algorithm-arcade:daily:v1';

export function dailyChallenge(now = new Date()) {
  const date = now.toISOString().slice(0, 10);
  const seed = hashSeed(date);
  const board = generateMaze(createBoard(11, 19, 20, 188), seed);
  return { date, board };
}

export function validateRoute(board: Board, route: number[]): boolean {
  return (
    route[0] === board.start &&
    route.at(-1) === board.goal &&
    new Set(route).size === route.length &&
    route.every(
      (cell, index) =>
        !board.walls.has(cell) &&
        cell >= 0 &&
        cell < board.rows * board.cols &&
        (index === 0 || neighbors(route[index - 1], board).includes(cell)),
    )
  );
}

export function readProgress(raw: string | null): Progress {
  if (!raw) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) return {};
    throw error;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  return Object.fromEntries(
    Object.entries(parsed).filter(
      ([date, moves]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number.isSafeInteger(moves) &&
        typeof moves === 'number' &&
        moves > 0,
    ),
  );
}

export function recordWin(progress: Progress, date: string, moves: number): Progress {
  return { ...progress, [date]: Math.min(progress[date] ?? Infinity, moves) };
}
