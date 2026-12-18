import { describe, expect, it } from 'vitest';
import { search, createBoard, generateMaze, type Algorithm } from './pathfinding';

describe('pathfinding', () => {
  it.each<Algorithm>(['bfs', 'dijkstra', 'astar'])('%s finds the corridor route', (algorithm) => {
    const board = createBoard(3, 5, 5, 9);
    board.walls = new Set([1, 6, 11]);
    expect(search(board, algorithm).path).toEqual([]);
    board.walls.delete(11);
    const result = search(board, algorithm);
    expect(result.path).toEqual([5, 10, 11, 12, 7, 8, 9]);
    expect(result.cost).toBe(6);
    expect(new Set(result.visited).size).toBe(result.visited.length);
  });

  it.each<Algorithm>(['dijkstra', 'astar'])('%s avoids costly terrain', (algorithm) => {
    const board = createBoard(3, 5, 5, 9);
    board.weights = new Set([6, 7, 8]);
    const result = search(board, algorithm);
    expect(result.cost).toBe(6);
    expect(result.path.filter((cell) => board.weights.has(cell))).toEqual([]);
  });

  it('BFS minimizes moves rather than weighted cost', () => {
    const board = createBoard(3, 5, 5, 9);
    board.weights = new Set([6, 7, 8]);
    expect(search(board, 'bfs').path).toEqual([5, 6, 7, 8, 9]);
    expect(search(board, 'bfs').cost).toBe(16);
  });

  it('handles coinciding endpoints and rejects invalid boards', () => {
    expect(search(createBoard(3, 3, 4, 4), 'astar').path).toEqual([4]);
    expect(search(createBoard(3, 3, 4, 4), 'astar').cost).toBe(0);
    expect(() => createBoard(0, 3, 0, 1)).toThrow();
    expect(() => createBoard(3, 3, -1, 8)).toThrow();
    const blocked = createBoard(3, 3, 0, 8);
    blocked.walls.add(0);
    expect(() => search(blocked, 'bfs')).toThrow();
  });

  it('creates reproducible, solvable mazes without mutating the input', () => {
    const board = createBoard(17, 31, 220, 244);
    for (const seed of [0, 1, 42, 932]) {
      const maze = generateMaze(board, seed);
      expect([...maze.walls]).toEqual([...generateMaze(board, seed).walls]);
      expect(maze.walls.size).toBeGreaterThan(150);
      expect(search(maze, 'bfs').path.length).toBeGreaterThan(0);
    }
    expect(board.walls.size).toBe(0);
    expect([...generateMaze(board, 1).walls]).not.toEqual([...generateMaze(board, 2).walls]);
  });
});
