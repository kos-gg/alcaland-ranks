# Coding rules

How code is written here, agreed over time. They add to CLAUDE.md's guidelines.

The goal: code as simple as possible to read, and easy to grow features in **one** game.

## What is shared and what belongs to a game

Each game builds its screens from common pieces and implements what is its own.

- **Share** only what is the same for every game it serves:
  - pure rules, in a `model/` folder (`whenLeaving`, `formatPlacesMoved`, `classicSettings`);
  - small leaf components that know no game (`EntityRowActions`, `LadderNameField`,
    `LadderEmptyState`, `LpChip`);
  - mechanisms identical everywhere (`useSaveEntities`, `useEditEntitiesForm`,
    `useCreateWowLadder`'s submit and error rules).
- **Keep per game**: screens and dialogs (composed from the shared pieces, read top to bottom),
  filters, and anything a game may grow on its own. A per-game copy of something game-specific
  is fine and wanted.
- **No shared screen with slots or options** for each game: every game-only feature would need
  a new option. `useLadderFilters` and a shared create dialog with `renderRow` slots were built
  and undone for this.
- **Shared code knows no game**: no game ids, types, modes or request shapes in `features/`,
  `shared/` or `games/wow/` (for one Warcraft game). What a game needs there it hands in, as
  `toGuildLadder` or a title badge. The only exceptions are the registries: `game.ts`, `App.tsx`
  and the backend's `Game` type.
- Judge duplication by this rule, not by how similar two pieces of code look.

## Code

- One component per file, each with its own CSS file. CSS is global: prefix a game's classes
  with the game (`lol-`, `classic-`…); `src/styles/class-owners.test.ts` enforces it.
- A rule a component applies (counting, choosing, naming) lives in `model/`, with unit tests;
  the component only draws.
- New functions and components are `const` arrow functions. Existing `function` ones stay as
  they are unless the task is to change them.
- `===` always. No `useCallback` unless the reference must stay the same. `useMemo` stays pure.
- Comments only for a why that the code can't say.
- Touch only what the task needs. A change that leaves something unused removes it.

## Tests

- Each test reads on its own, top to bottom, with the game's real words and selectors: repeat
  across games rather than add a layer of adapters (DAMP over DRY).
- Share only typed infrastructure without game logic: the fake backend, data builders.

## Before calling it done

- `pnpm exec tsc -p tsconfig.json --noEmit`, `pnpm typecheck:acceptance` (the acceptance tests
  import app types, and CI checks them apart), `pnpm lint`, `pnpm test:run`, and the **whole**
  Playwright suite (`pnpm exec playwright test`): a markup change can shift the accessible names
  acceptance tests find things by, and only they catch it.
- `prettier --write` only on the files changed, listed one by one, never a folder:
  `PROJECT_CONTEXT.md`, `eslint.config.js`, `acceptance/` and the JSON data under `src`
  (`talent-trees.json`) aren't prettier-formatted and would be rewritten whole.
- A visible change is checked on screen too, at desktop and phone width.
