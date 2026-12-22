# Case study: adding WoW Forever (November 2026)

The complete, real walk-through of the third game added to the app, branch
`feature/wow-forever`. Read it alongside `SKILL.md`: the skill says *what* to do, this
says *how it actually went*, what broke and how it was fixed.

Paths below are as they were then. Since, the Warcraft games moved into one family
folder: `src/games/wow/` → `src/games/wow/retail/`, `src/games/wow-forever/` →
`src/games/wow/forever/`, with what they share in `src/games/wow/` itself.

## The brief

"Landing like WoW with another title; to create a ladder ask region, name and surname;
in the ladder show class icon, avatar, equipped item level, level, guild and ruleset,
WoW-like style." The backend already supported `WOW_FOREVER`; its contract lived in a
Claude Doc the user linked (`claude.ai/artifact/7w8FBgbaLB3V5MAtVn1eq8`).

## How it went, step by step

1. **Contract first.** Read the doc with the Claude Docs connector (`read` the project,
   then the tab's node), then confirmed it against the backend source by absolute path:
   `datacache/domain/WowForeverData.kt` (the /data row), `views/ViewsDomain.kt` (the
   `wow_forever` query value), `tasks/TasksDomain.kt`. Found that the Sync button needed
   nothing: `CACHE_GAME_VIEW_DATA_TASK` is generic and the backend routes it per game.
2. **Design presented, three decisions asked** (all approved):
   - slug `wow-forever` in the URL, `wow_forever` for the API → a `query` per game;
   - class art shared between Warcraft games → `src/shared/warcraft/`;
   - no score in this game → rank by level, then experience, then equipped ilvl.
3. **Commits, one concern each**, each verified before committing:
   1. move class art to `src/shared/warcraft/` (WoW only changes imports);
   2. register the game + landing + create dialog;
   3. ladder detail (read-only);
   4. edit with pending rows and error dialog;
   5. rename copy ("Leveling ladder tracker" → "Forever ladder", user's call: once
      everyone is max level it is no longer about leveling);
   6. `PROJECT_CONTEXT.md`.
4. **Independent review** by a sub-agent using this skill as checklist (the user asked
   for it). It found duplication with LoL and test gaps; fixed in two more commits.
5. **User feedback rounds**: race instead of avatar, sync failures not reported, avatar
   removed from the API.

## Errors found and how they were solved

### The URL slug is not the backend's game name
- Symptom (caught in design): `viewsPath` sent the slug straight as `?game=`; fine for
  `wow`/`lol`, wrong for `wow-forever` (backend wants `wow_forever`).
- Fix: `GAME_INFO: Record<GameSlug, { label, query }>` in `shared/game/game.ts` and
  `gameQuery(slug)`. First version was an array + `find(...)!`; the review pointed out a
  forgotten entry would only fail at runtime, so it became a `Record` keyed by slug →
  forgetting it fails `tsc`.

### A game must not import another game, but Warcraft games share art
- Class icons/colours lived in `games/wow/`; ESLint's boundary rule forbids
  `games/wow-forever` importing them, and copying 13 webp files is duplication.
- Fix: `git mv` them to `src/shared/warcraft/` (with their own key helpers, no import from
  `games/wow/utils`), repoint WoW imports, including the `vi.mock` path in
  `ladder-row.test.tsx`. Later the race-image module followed the same path.

### Prettier rewrote files that are not prettier-formatted
- `npx prettier --write` over folders plus `eslint.config.js` reformatted the whole
  ESLint config (49-line diff for a 1-word change). Same mistake had happened before with
  `PROJECT_CONTEXT.md` and `acceptance/wow/view-detail.spec.ts`.
- Fix: `git checkout -- eslint.config.js`, reapply the one change with `sed`. Rule now:
  pass prettier the exact files you changed; never those three files.
- zsh gotcha: `F="a b c"; prettier $F` passes ONE argument in zsh. Use an array:
  `F=(a b c); prettier "${F[@]}"`.

### Copy-paste from LoL instead of sharing behaviour
- The review found `useForeverViewData` identical to `useLolViewData`, the edit-form hook
  a line-for-line copy of LoL's, and the limit messages written four times.
- Fix (own commit, LoL's tests as safety net): shared `useLadderData<T>`,
  `useEditEntitiesForm` (game passes `entityRows`, `key`, `toEntity`, `formatEntity`,
  `formatRow`, `notFoundHint`), `formatLimitError(err, noun)`, and `useEntityRows` now
  exposes `hasUnfinishedRows` instead of each game recomputing it.
- Lesson: when the second game needs the same *behaviour*, extract it then; keep row
  *markup* per game. Lists/markup that are borderline (edit member list, create submit)
  wait for the next game.

### Sync failures never showed the error dialog
- Symptom (user, after testing against the real backend): editing with a character
  Blizzard can't find shows no error.
- Cause: `useSaveEntities` (inherited from the original WoW code) only looked for failed
  entities when the operation was `FAILED`. The backend's `GameSyncEventProcessor` logs
  per-entity sync errors as non-fatal and still emits `ViewSyncCompletedEvent`, so the
  operation ends `COMPLETED`; `FAILED` only when the whole sync throws
  (`OperationsService`).
- Fix: always compare the saved list with the refetched `/data` when the operation ends.
  Added a unit test for "COMPLETED but missing" and made the Forever acceptance test use
  `COMPLETED`, like the real backend. This fixed all three games.
- Lesson: acceptance mocks encode assumptions about the backend; check them against the
  backend source, not against the previous frontend.

### Avatar → race
- First version showed Blizzard's avatar URL with the class icon on its corner, with an
  `onError` fallback and a retry when the URL changed. The user then asked for the race
  instead, with no art yet, and the backend dropped `avatar`.
- Fix: race-image module moved to `src/shared/warcraft/race-images.ts`
  (`import.meta.glob` over `assets/races/*.png`); portrait = race + class badge, or the
  class icon alone when the race has no file. Bundled assets cannot fail to load, so no
  `onError` is needed. `avatar` removed from `ForeverCharacter` and every fixture.

### Accessibility details the review caught
- The class icon standing in for the portrait had `alt=""` → screen readers lost the
  class. Fix: a real `alt`/`title` whenever an image is the only picture of something.
- `aria-label` on a plain `div` is ignored by screen readers. Fix: a `.sr-only` utility
  in `theme.css` and `<span className="sr-only">Level </span>22`.
- Testing Library: an `<img alt="">` is not `getByRole('img')`; query the DOM or give it
  a real alt.

### Smaller things
- Mobile create row (name + surname + region + buttons) cut the surname: wrap so the two
  inputs share a line and region/actions go below (`@media (max-width: 480px)`).
- Region `us` must read "NA" everywhere: one `regionLabel()` in `constants/regions.ts`
  instead of `toUpperCase()` in three places.
- A rename in the landing copy is a user decision (title "Forever ladder"); ask, don't
  invent product names.
- Tie-breaking the ranking by name was proposed by the review and rejected by the user:
  don't add it unless asked.
- On mobile the "+ Ladder" button has no accessible name (pre-existing, every game):
  Playwright `getByRole('button', { name: 'Ladder' })` fails at 375 px.

### CI (not caused by the branch)
- `pnpm exec playwright install chromium --with-deps` failed: GitHub's `ubuntu-latest`
  moved to Ubuntu 26.04, which Playwright 1.59.1 does not support. Check
  `git diff main..HEAD -- .github package.json pnpm-lock.yaml` before blaming the branch,
  and run the acceptance suite locally to prove the tests themselves pass. Fix options:
  pin `runs-on: ubuntu-24.04`, or upgrade Playwright once a version supports 26.04.

## Verification habits that paid off

- After every commit-sized change: `tsc -b`, `eslint src --max-warnings 0`, prettier on
  the changed files, full `vitest run`, full acceptance on port 5174, new specs with
  `--repeat-each 3`; then delete `test-results/` and the temp Playwright config.
- Screenshots (desktop 1280 and mobile 375) through a throwaway spec in
  `acceptance/zz-shots/` writing PNGs to the scratchpad, deleted before committing. They
  caught the cut-off surname and confirmed every visual change before showing the user.
