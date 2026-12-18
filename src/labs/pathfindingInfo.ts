import type { Algorithm } from '../algorithms/pathfinding';

export const pathfindingInfo: Record<
  Algorithm,
  { name: string; short: string; description: string; time: string; code: string[] }
> = {
  astar: {
    name: 'A* Search',
    short: 'A*',
    description:
      'A little direction goes a long way. A* balances the cost so far with an educated guess of the distance left to the goal.',
    time: 'O((V + E) log V)',
    code: [
      'frontier.push(start)',
      'while frontier is not empty:',
      '  node = lowest(g + h)',
      '  if node == goal: return path',
      '  for next in neighbors(node):',
      '    relax(next, cost + weight)',
      '    priority = g(next) + h(next)',
    ],
  },
  dijkstra: {
    name: "Dijkstra's",
    short: 'Dijkstra',
    description:
      'Slow and steady, with a guarantee. Always explore the cheapest known route first. Perfect when some terrain costs more than others.',
    time: 'O((V + E) log V)',
    code: [
      'distance[start] = 0',
      'frontier.push(start)',
      'while frontier is not empty:',
      '  node = lowest(distance)',
      '  if node == goal: return path',
      '  for next in neighbors(node):',
      '    relax(next, cost + weight)',
    ],
  },
  bfs: {
    name: 'Breadth-first',
    short: 'BFS',
    description:
      'Explore like ripples in a pond: one layer at a time. BFS finds the fewest moves, but ignores terrain costs when choosing its route.',
    time: 'O(V + E)',
    code: [
      'queue = [start]',
      'while queue is not empty:',
      '  node = queue.pop_front()',
      '  if node == goal: return path',
      '  for next in neighbors(node):',
      '    if next is undiscovered:',
      '      queue.push_back(next)',
    ],
  },
};
