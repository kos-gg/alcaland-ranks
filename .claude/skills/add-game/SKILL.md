---
name: add-game
description: Add a new game (one the serresiete backend already supports) to the alcaland-ranks frontend, following the multi-game architecture shared by WoW Retail, Forever, Classic and League of Legends. Use when the user asks to support, port or add a game, a game mode, or a new game landing/ladder view.
---

# Add a game to alcaland-ranks

The app is one React frontend for every game the backend understands. A game is a
first-class dimension: it lives in the URL (`/<slug>/...`), in its own folder
(`src/games/<slug>/`, or `src/games/wow/<game>/` for a Warcraft game), and plugs into
shared code (`src/features/`, `src/shared/`) that knows nothing about any game. WoW Retail (`wow`) and League of Legends (`lol`) are the
reference implementations, with WoW Forever (`wow-forever`) and WoW Classic
(`wow-classic`, whose Era and Hardcore are modes of one game); copy their shape, not
their content.

Read `PROJECT_CONTEXT.md` first (architecture, vocabulary `view` = ladder,
`entity` = character/player, testing notes). Then read
`case-study-wow-forever.md` (next to this file): the real walk-through of adding WoW
Forever, with every error hit and how it was solved. Where it differs from this file or
the code, the code is right.

## Working mode

- **Design before code.** Present the plan for each step (files, data flow, what is
  shared vs per-game) and wait for the user's OK. They review and want to understand
  the reasoning; no "frankenstein" code.
- **Deployable releases.** Ship the game in small releases that each work on their own
  (e.g. 1: switcher + landing listing ladders, 2: create, 3: ladder detail, 4: edit).
- Commit only when the user asks; one concern per commit.

## Step 0 — Learn the backend contract (read-only)

1. Read the per-game contract doc with the Claude Docs connector:
   https://claude.ai/artifact/QSvdi4x32ewZFZLVerKwvP
2. Confirm details in the backend source, `src/main/kotlin` in the local clone of
   `serresiete-backend` (usually next to this repo), using absolute paths. **Never `cd`
   into that repo** (direnv loads secrets) and never modify it.
3. Write down, for the new game:
   - backend game id (UPPERCASE in JSON bodies, `game: 'WOW_CLASSIC'`) and query value
     (lowercase, `?game=wow_classic`);
   - its modes, if it has several (Classic's Era and Hardcore are modes of one game, sent as
     `mode` in `extraArguments`): a new mode extends its game, it is not a new one;
   - the entity request shape sent in `POST/PUT /views` and `POST /entities/exists`;
   - the `/views/{id}/data` row shape (it is a different model per game: never share a
     model just because two games look alike, e.g. WoW Classic ≠ WoW Retail);
   - static endpoints, if any (`/sources/<game>/static`);
   - the sync task the detail header triggers.

Facts that hold for every game:
- Derive a view's game from `view.game`, **never** from an entity's `type`.
- An entity that has not synced yet is **absent** from `/data` (it does not come back
  with a null score).
- A sync operation ends **`COMPLETED` even when some entities failed** (the backend logs
  them as non-fatal); it is `FAILED` only when the whole sync crashes. Entities that failed
  are the ones missing from `/data` once the operation ends — `useSaveEntities` already
  works this way, so don't key error reporting on the operation status.
- View ids are UUIDs unique across games; one login covers all games.
- `PUT /views/{id}` takes the same body as `POST /views`:
  `{ name, entities, published, featured, game }`.

## Step 1 — Register the game

- `src/shared/game/game.ts`: add the slug to `GameSlug` and its entry to `GAME_INFO`
  (`label`, `icon` and `color` for the switcher, `query` for `?game=`). The URL slug is kebab-case
  (`wow-forever`) while the backend's query value is its enum in lower case
  (`wow_forever`); `gameQuery(slug)` translates, and a missing entry fails `tsc`.
- `src/features/views/api/view-types.ts`: add the backend id to `Game`.
- `src/app/App.tsx`: add `<Route path="/<slug>" element={<GameLayout key="<slug>" game="<slug>" />}>`
  with an index landing and a `:viewId/:slug?` detail. Update `App.test.tsx`.
- `eslint.config.js`: cover the new folder with the boundary rule (a game must not import
  another game). A Warcraft game only needs adding to `WOW_GAMES` (`['retail', 'forever', 'classic']`);
  any other game gets a block like `lol`'s. Edit it by hand.

## Step 2 — Create the game folder

Same layout as the other games, in `src/games/<slug>/`, or in `src/games/wow/<game>/`
for a Warcraft game (such as `src/games/wow/classic/`):

```
src/games/<slug>/
  api/          <slug>-types.ts, <slug>-entity-api.ts (verify via /entities/exists),
                calls to game-only endpoints or external APIs (LoL: data-dragon.ts)
  assets/       images and the modules that map them (never in constants/)
  components/
    landing/    <slug>-landing.tsx, create-<slug>-view.tsx
    view-detail/<slug>-view-detail.tsx, the ladder, rows, actions/ (edit dialog)
  constants/    fixed data, no images
  hooks/        one hook per screen concern
  model/        pure domain logic (ranking, keys, formatting) with unit tests
```

Shared code must stay generic: if a shared component needs a game concept (e.g. WoW's
`isGuild`), resolve it inside the game and pass the shared code a neutral value.

Warcraft games (Retail, Forever, Classic) take class icons, class colours and race art
from `src/games/wow/` (`CLASS_IMAGES`, `getClassImageKey`, `CLASS_COLORS`,
`getClassSlug`, `getRaceImage`, `getRaceFilterImage`); they need no copy in their own
`assets/`. Spec icons are each game's own (`spec-images.ts` in Retail and Forever).
Anything a second Warcraft game needs goes up
to `src/games/wow/`, never to `src/shared/`. Race art is picked up from `src/games/wow/assets/races/<race>_<gender>.webp`; until a race has a file,
fall back to the class icon.

A game can opt into its own look (ask the user; the default theme is fine): add
`<slug>-theme.css` in its folder with a `:root[data-game='<slug>']` block that
redefines only the tokens from `src/styles/app/theme.css` it wants to change, and import
it in `src/styles/index.css`. `GameLayout` already sets `data-game`. Model it on
`src/games/wow/forever/forever-theme.css`.

## Step 3 — Landing

- `<Slug>Landing` shows its `<Slug>Intro` when signed out, else the shared `ViewsPage` with
  `mark`, `title`, `copy` (`members`), `CreateDialog` and `EmptyState`. Listing, paging,
  deleting and opening ladders are already shared.
- `<Slug>FirstLadder` is the `EmptyState`: the game's ways to start as `StartOption` cards in a
  `FirstLadder`, beside the game's example ladder from its intro. A card calls `onCreate(start)`
  and the dialog gets that `start` (Warcraft games read it with `createModeOf`).
- `Create<Slug>View` implements `CreateDialogProps`; its form hook builds on the shared
  `useEntityRows` (rows, verification badge, duplicates) and posts
  with the shared `createLadder({ name, entities, game, extraArguments })`. The entity API's verify
  functions are one call to the shared `checkEntity` / `checkGuild` (`features/views/api/entityApi.ts`).
  A **Warcraft** game doesn't write that form: its hook passes its rows hook, how a row is named,
  its not-found hint and `toLadder` (entities, game, extra arguments) to `useCreateWowLadder`
  (`src/games/wow/hooks/`; Forever's is the shortest). The dialog stays the game's own, built
  from the shared parts (`FormDialog`, `LadderNameField`, `EntityRowsList`).
- Messages: `formatNotFoundMessage(names, NOT_FOUND_HINT)`, `formatDuplicateMessage` and
  `formatLimitError(err, noun)` from `src/features/views/utils.ts`; the game only defines
  its hint and its noun.
- Keep the entity's small helpers in `model/` (key, display name, "is complete",
  `to<Entity>Ref` that strips a /data or form row down to the identifying fields) and
  reuse them in rows, forms and the detail instead of re-mapping inline.

## Step 4 — Ladder detail

- Read data with the shared `useLadderData<Row>(viewId)` (`rows`, `cachedRows`, rename
  them when destructuring). `cached-data` is the previous snapshot: use it for movement
  (score/LP/levels gained, places gained or lost). Build the ranked entries inside the
  ladder component with `useMemo`, from a pure `model/ladder.ts` (`buildLadder`).
- `useLadderUnavailable(isValid, error)` sends the visitor back to the game's ladders when the one
  opened doesn't exist and shows a toast for other load errors, and `LadderEmptyState` (`noun`, `onAdd`) shows a ladder with nobody in
  it. Places gained or lost are written with `formatPlacesMoved` (`features/views/model/`).
- `useView(viewId)` gives `isOwner` (the landing seeds the `['view', id]` query before
  navigating; never pass the view through navigation state).
- `ViewDetailHeader` + `useSyncView` for the title, Sync button and Edit button (`onEdit`, null for
  whoever can't edit). The edit dialog lists its members with the shared `EditMembersList`, which searches and pages them
  (a name and a meta text, or the game's own `content`: Retail's `edit-member.tsx`).
  Both the create and the edit dialog are a shared `FormDialog` with the game's fields inside.
  The rows being added go inside the shared `EntityRowsList`, which scrolls past five.
- **Edit is the same for every game.** The edit dialog builds its list from the
  `/data` rows (not from the view's entities). Its form is the shared
  `useEditEntitiesForm(members, onSave, onClose, { entityRows, key, toEntity,
  formatEntity, formatRow, notFoundHint })`; the game hook only wires its rows hook in.
  Saving goes through the shared
  `useSaveEntities(viewId, viewName, data, { game, noun, fromData, key, toRequest })`,
  which returns `{ pending, failed, isSaving, save, clearFailed }`:
  - render `pending` rows (added = `syncing`, removed = `deleting`) with the shared
    `PendingStatus`, inside the game's own row markup; the ladder's other rows are
    `settledRows`, which leaves them out;
  - show `failed` with the shared `SyncErrorDialog` (game supplies title, description
    and `{ key, name, meta? }` items);
  - disable Edit and Sync while `isSaving`. You cannot navigate into a ladder while it is
    being created and synced.
- Share behaviour, not rows: each game keeps its own row layout (WoW cards, LoL table).
- Prefix every CSS class with the game (`lol-`, `classic-`, `forever-`): CSS is global, and
  `src/styles/class-owners.test.ts` fails when two games define the same class.

## Step 5 — Tests

- Unit (Vitest, colocated `*.test.ts(x)`): model functions, the entity API's verify
  (valid / invalid / unchecked / network error), form hooks (including the limit
  message), and a component test of the ladder (fallbacks for null fields, movement
  badges, pending rows).
- Acceptance (Playwright), journeys only, laid out as PROJECT_CONTEXT.md's "Where a test
  goes" says: `acceptance/features/<slug>/` with a file per ladder journey, the same names
  as the other games (those in `LADDER_JOURNEYS` in `features/ladder-journeys.spec.ts`, including
  `invite-ladder`, and `guild-ladder` if the game has guilds), each
  written plainly with the game's real words, against `mocks/ladders.ts`. Add the game to
  `features/ladder-journeys.spec.ts`. The game's mocks go in `acceptance/mocks/<slug>.ts`,
  typed with the game's own types, with its entity type for `LadderRequest<E>`. A test that
  needs two games (like `features/game-switcher.spec.ts`) lives at the root of `features/`.
  Add to `acceptance/layout/` only a visual rule that broke or would really hurt.
- If a journey fails for the new game, the game is missing the behaviour or wires it
  differently: fix the game, not the journey.

## Step 6 — Verify

Run all of these and report real results:

```
npx tsc -b
npx eslint src --max-warnings 0
npx prettier --check <changed files>      # --write only on src files you changed
pnpm typecheck:acceptance
npx vitest run
```

Acceptance: never touch the user's dev server on 5173. Use a temporary
`playwright.tmp-5174.config.ts` (the `features` and `layout` projects of
`playwright.config.ts`, baseURL
`http://localhost:5174`, webServer `pnpm dev --mode acceptance --port 5174 --strictPort`,
`reuseExistingServer: false`), run it, then delete it. Repeat new specs with
`--repeat-each 3` to catch flakiness.

After `tsc -b`, remove `test-results/`; its `.tsbuildinfo` and `vite.config.js`/`.d.ts`
are gitignored.

Never run `prettier --write` on `PROJECT_CONTEXT.md`, `eslint.config.js` or the
`acceptance/` folder (not prettier-formatted; it rewrites them whole).
Pass prettier the exact files you changed, never a folder plus root config.

## Step 7 — Document

Update `PROJECT_CONTEXT.md` (per-game layout, hooks list, query keys if new ones) by
hand, keeping the diff to the lines that changed.

## Pitfalls already paid for

- Images belong in the game's `assets/`, not in `constants/`.
- External APIs used by one game (LoL's Data Dragon) live in that game's `api/`.
- Playwright `page.route` for `/views/{id}` also catches the GET that runs after a save:
  branch on `route.request().method()` instead of capturing every request.
- The test QueryClient has `gcTime: 0`; assert cache seeding with a `setQueryData` spy.
- A row that expands is a `<tr onClick>` with a real `<button aria-expanded>` inside for
  the keyboard; links in the row call `stopPropagation`.
- A decorative image (`alt=""`) is not an accessible `img`: when it is the only picture
  of something (e.g. a class icon standing in for a missing avatar), give it a real
  `alt`. Use `.sr-only` for text only screen readers need ("Level 22").
- Navigate with the slug from `useGame()`, never a hardcoded `/<slug>`.
- Acceptance mocks encode assumptions about the backend: check operation statuses and
  payloads against the backend source, not against what the previous frontend expected.
- In zsh, a file list in a string is one argument: use an array, `F=(a b); cmd "${F[@]}"`.
- If CI fails, check `git diff main..HEAD -- .github package.json pnpm-lock.yaml` and run
  the suite locally before assuming the branch broke it (runner images change under you).
- Keep colours on theme tokens (`--up`, `--down`, `--ink-*`, `--rarity-*`) and check
  contrast on the panel backgrounds; small labels need `--ink-2` or `--ink-3`.
