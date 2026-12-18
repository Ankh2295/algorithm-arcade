<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="" />
</p>

<h1 align="center">Algorithm Arcade</h1>

<p align="center">
  <strong>Algorithms, made playable.</strong><br />
  Draw a maze. Race an algorithm. Follow your curiosity.
</p>

<p align="center">
  <a href="https://Ankh2295.github.io/algorithm-arcade/"><strong>Open the playground →</strong></a>
  · <a href="#run-locally">Run locally</a>
  · <a href="#inside-the-arcade">Explore the labs</a>
  · <a href="#engineering-notes">Engineering notes</a>
</p>

<p align="center">
  <a href="https://github.com/Ankh2295/algorithm-arcade/actions/workflows/ci.yml"><img src="https://github.com/Ankh2295/algorithm-arcade/actions/workflows/ci.yml/badge.svg" alt="Build, tests, and deployment status" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="Strict TypeScript" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-C6B0FC" alt="MIT license" /></a>
</p>

![Pathfinding Arena showing A* exploring an editable board and finding a route around walls](docs/images/pathfinding.png)

## Why an arcade?

An algorithm makes more sense when you can change its input, pause its decisions, and ask “what if?”
Algorithm Arcade is a small, deliberately hands-on learning space: three complete labs, real
implementations, and explanations beside the action.

No accounts. No API keys. No backend. Even the fonts are self-hosted.

## Inside the arcade

### Pathfinding Arena

- Draw and erase walls; add terrain that costs five times as much to cross.
- Move the start and goal to create your own experiments.
- Compare **A\***, **Dijkstra**, and **breadth-first search**, or race all three on the same board.
- Generate reproducible depth-first mazes.
- Play, pause, step forward, change speed, or show the result instantly.
- Inspect explored cells, route length, and total terrain cost. Unreachable goals are handled explicitly.

**Try this:** add expensive terrain along the direct route. BFS finds the fewest moves; Dijkstra and
A\* find the cheapest route. These are not always the same thing.

### Sorting Studio

- Explore **bubble**, **insertion**, **merge**, and **quick sort**.
- Compare two algorithms against identical input, with synchronized operation-level playback.
- Experiment with random, reversed, sorted, and few-unique-value arrays.
- Change the array size from 16 to 64 values.
- See actual comparisons and array writes, rather than invented timing benchmarks.

**Try this:** compare bubble sort and last-pivot quick sort on already sorted input.

### Daily Challenge

- A reproducible maze generated from the current **UTC date**: the same puzzle for everyone.
- Navigate by clicking adjacent cells, using the arrow keys, or the on-screen direction buttons.
- Backtrack, undo, restart, or request a hint. There is no timer.
- Save your best route for each day and count solved puzzles locally.
- Keep playing if browser storage is unavailable; the app tells you when progress cannot be saved.

<details>
<summary><strong>See Sorting Studio, Daily Challenge, and the mobile layout</strong></summary>

![Sorting Studio with measured comparisons and writes](docs/images/sorting.png)

![Daily Challenge with an interactive maze and locally saved progress](docs/images/daily.png)

<img src="docs/images/mobile.png" width="360" alt="Algorithm Arcade on a narrow mobile screen" />

</details>

## Run locally

Use **Node.js 22.12 or newer** and npm.

```bash
git clone https://github.com/Ankh2295/algorithm-arcade.git
cd algorithm-arcade
npm ci
npm run dev
```

Open the local address printed by Vite, followed by `/algorithm-arcade/`.

```bash
npm run build
npm run preview
```

The production build is a static site in `dist`. The default base path is `/algorithm-arcade/`,
matching GitHub Pages project hosting. Change `base` in `vite.config.ts` for another deployment path.

## Quality checks

```bash
npm run lint
npm run format:check
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

The unit tests cover weighted paths, unreachable goals, coinciding endpoints, maze reproducibility,
sorting outputs and operation counts, route validation, and saved-score handling.

Playwright exercises the real UI at desktop and mobile sizes: editing, playback, races, unreachable
boards, sorting comparisons, daily completion and reload, keyboard movement, reduced motion, and
unavailable storage. Axe checks all three labs against automated WCAG 2.2 AA rules. Automated checks
are useful coverage, not a claim of complete accessibility conformance.

## Engineering notes

**Pure algorithms, separate playback.** The engines in `src/algorithms` do not import React or access
the DOM. Searches return exploration order and route; sorting returns immutable operation snapshots.
The UI replays those results, so pausing and stepping do not change the answer.

**Honest comparisons.** Races compare search expansions, not CPU benchmarks. Sorting compares recorded
operations; a swap counts as two array writes. Animation speed is not an algorithm's runtime.

**Weighted search.** Movement is four-directional, with nonnegative entry costs of 1 or 5. A\* uses an
admissible, consistent Manhattan-distance heuristic. Dijkstra and A\* use a binary min-heap. BFS uses a
FIFO queue and ignores weights when choosing a route.

**Complexity labels describe the algorithm.** Visualization adds snapshot storage, intentionally
bounded by the UI's array sizes. Quick sort uses a last-element pivot: average time is O(n log n), but
worst-case time is O(n²) and recursion space is O(n). Insertion sort uses adjacent swaps.

**Deterministic puzzles.** A seeded pseudorandom generator drives maze carving. The UTC date becomes the
daily seed. Completed routes are checked for endpoints, adjacency, walls, and repeated cells before
being saved.

**Small, static deployment.** React, strict TypeScript, Vite, and Lucide icons. No runtime service
dependencies, tracking scripts, external font requests, or application data sent to a server. Hosting
providers may keep their own request logs.

```text
src/
  algorithms/      Pure search, sorting, maze, and daily-puzzle logic
  components/      Accessible grid, playback controls, and explanatory panels
  labs/            The three interactive experiences
  App.tsx          Navigation and the application shell
  styles.css       Responsive design and reduced-motion styles
tests/
  arcade.spec.ts   Desktop/mobile interaction and accessibility checks
```

## Keyboard and privacy

- Use **Tab** to move between controls and enter the active grid.
- In the pathfinding grid, use **arrow keys** to move focus and **Enter / Space** to apply the selected tool.
- In the daily maze, **arrow keys** move the player. A wall does not move your focus away from the player.
- Use **left / right arrows**, **Home**, and **End** to switch between lab tabs when a tab is focused.
- Reduced-motion preferences show algorithm results without automatic playback animation.
- Daily scores use the browser's `localStorage` under `algorithm-arcade:daily:v1`. Clearing site data
  removes them. Scores do not sync across devices.

## Deployment

The GitHub Actions workflow runs formatting, lint, unit tests, desktop/mobile browser tests, and a
production build. Pushes to `main` deploy the verified `dist` artifact to GitHub Pages.

In repository **Settings → Pages**, select **GitHub Actions** as the build source. No deployment
secrets or paid hosting are required.

## Contributing

Useful contributions start with a reproducible bug, a clearer explanation, or a specific accessibility
improvement. Open an issue describing the behavior and expected outcome before proposing a new lab.
For code changes, include a focused regression test and run the quality checks above.

## License and credits

[MIT](LICENSE). Icons are from [Lucide](https://lucide.dev/) (ISC). DM Sans and Space Grotesk are
self-hosted through [Fontsource](https://fontsource.org/) and distributed under the SIL Open Font
License. [Third-party notices](public/THIRD_PARTY_NOTICES.txt) ship with the deployed site.
