import { describe, expect, it } from 'vitest';
import { dailyChallenge, validateRoute, readProgress, recordWin } from './challenge';
import { search } from './pathfinding';

describe('daily challenge', () => {
  it('uses the UTC date and always creates a solvable daily board', () => {
    const first = dailyChallenge(new Date('2026-12-17T00:01:00Z'));
    const second = dailyChallenge(new Date('2026-12-17T23:59:00Z'));
    expect(first.date).toBe('2026-12-17');
    expect([...first.board.walls]).toEqual([...second.board.walls]);
    expect(search(first.board, 'bfs').path.length).toBeGreaterThan(1);
    expect([...first.board.walls]).not.toEqual([
      ...dailyChallenge(new Date('2026-12-18T00:00:00Z')).board.walls,
    ]);
  });

  it('rejects jumps, loops, walls, and incomplete routes', () => {
    const { board } = dailyChallenge(new Date('2026-12-17'));
    const route = search(board, 'bfs').path;
    expect(validateRoute(board, route)).toBe(true);
    expect(validateRoute(board, [board.start, board.goal])).toBe(false);
    expect(validateRoute(board, route.slice(0, -1))).toBe(false);
    expect(validateRoute(board, [route[0], route[1], route[0], ...route.slice(1)])).toBe(false);
  });

  it('retains the best score per day and ignores corrupt saved data', () => {
    expect(readProgress('not json')).toEqual({});
    expect(readProgress('{"2026-12-17":-1,"fake":10}')).toEqual({});
    expect(readProgress('{"2026-12-17":4.5}')).toEqual({});
    const first = recordWin({}, '2026-12-17', 12);
    expect(recordWin(first, '2026-12-17', 15)['2026-12-17']).toBe(12);
    expect(recordWin(first, '2026-12-17', 10)['2026-12-17']).toBe(10);
    expect(first['2026-12-17']).toBe(12);
  });
});
