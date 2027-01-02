# Project Context

Orientation for anyone (human or agent) picking up this codebase.
For *how to work* here — coding conventions, when to ask vs. assume — read `CLAUDE.md`.

## What this is

**Alcaland Ranks** — a World of Warcraft **Mythic+ ladder tracker**. Users assemble a
"ladder" of characters and compare their Mythic+ scores, best runs per dungeon, and
week-over-week movement.

## Stack

- React + TypeScript + Vite
- **TanStack Query** — all data fetching and mutations
- **Redux Toolkit** — auth state, and the ladders being created (`creatingViewsSlice`), edited
  (`savingViewsSlice`), synced (`syncingViewsSlice`) or deleted (`deletingViewsSlice`), which
  outlive the page that started it
- React Router, lucide-react icons, date-fns
- **Radix UI** — `react-dialog` (the three modals) and `react-dropdown-menu` (the account
  menu and the character menu)
- Vitest + Testing Library (unit), Playwright (acceptance)
- Plain CSS, one file per component. No Tailwind, no component library.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server (port 5173) |
| `pnpm test` | Vitest watch |
| `pnpm test:run` | Vitest once |
| `pnpm test:acceptance` | Playwright (boots its own dev server via `.env.acceptance`) |
| `pnpm lint` | `eslint src --max-warnings 0` |
| `pnpm format` | Prettier over `src` |

`pnpm lint` runs with `--max-warnings 0`, so a `react-hooks/exhaustive-deps` **warning
fails the build** like an error.

## Backend

Everything is served by **`serresiete-backend`** (separate repo, `http://localhost:8080`
in dev via `VITE_API_HOST`). The frontend makes **no API calls to raider.io** or any
other external service — all data is proxied.

The one exception is images: `Dungeon.icon` from the season payload is rendered
straight into an `<img src>`, so the browser does load raider.io's CDN directly. This is
deliberate — see "Dungeon icons" below. WoW Forever item icons (`WowItem.icon`) work the
same way against Blizzard's CDN, falling back to the slot's own art when one fails to load.

## Architecture

Feature-based folders under `src/features/`, with `src/shared/` for cross-cutting code.
Each game has its own folder: `src/games/lol/`, and the Warcraft games side by side in
`src/games/wow/` (`retail/`, `forever/`, `classic/`), where what they share sits too. Each repeats the same layout:
`api/` (types and calls), `assets/` (images and the modules that map them),
`components/` (`landing/`, `view-detail/`), `constants/` (fixed data, no images),
`hooks/` and `model/` (pure domain logic). `src/features/views/` keeps only what every
game shares: the ladder list, the detail header, sync, the create-form row logic and
the dialog/form styles. `src/assets/` keeps only app-wide files (logo, fonts, and the
game switcher's icons in `game-icons/`: single-colour glyphs it paints as a CSS mask, in
the colour `game.ts` gives each game).
Each game's own logo, shown on its landing, is `assets/logo.webp` in its folder.
`src/games/wow/` itself holds what every Warcraft game uses: class and spec icons, class
colours, the race art (`assets/races/<race>_<gender>.webp`, e.g. `nightelf_male.webp`),
the Characters/Guild toggle of the create dialog (`components/create-mode-toggle.tsx`)
and the ladder's toolbar: the class and race filters (`icon-filter.tsx`,
offering only what the ladder has: `model/filter-options.ts`), `ladder-toolbar.tsx`,
`ladder-no-results.tsx`, and the sortable column headers (`sort-header.tsx`, with the
sort state in `column-sort.ts`). In every game a filter takes
several picks, which add up, and filters cross each other (`src/features/views/model/picks.ts`).
It also holds what the Classic-era games say of a character
the same way: the types (`api/character-types.ts`), the equipment sheet with its item
tooltips and Wowhead's 3D model (`components/character-panel/`, told which game's content to
load by a `WowheadEnv`), the ladder by level with what each one gained (`model/level-ladder.ts`),
and the stats, XP and talent-build logic (`model/`). `RealmSelect`
takes the realms to offer, as each game has its own. Each game sorts its own rows in its `model/ladder.ts`.
Spec icons go by Retail's spec names; Forever maps the two Classic trees renamed since
(Combat, Feral Combat). Race art goes by the character's gender (`getRaceImage`); a
filter, which takes in both, uses one icon per race (`getRaceFilterImage`), alternating
female and male art across races. Retail doesn't show race art: its data has
no gender, and its ladder shows none.
WoW Classic (`classic/`) came from o7gg, a site of its own, and now looks like the other games,
with a look per mode (see the themes below). A ladder follows one mode, Era or Hardcore, set when
it is created and sent in `extraArguments`; `/views` and the ladder's `/data` carry it, so its
page and the list (`ModeTag`) can say which it is to anyone who can see it. Both share
Blizzard's namespace, so the wrong mode isn't rejected by the backend: `constants/realms.ts` offers
each its own realms (from Blizzard's realm status; update it by hand if Blizzard opens or closes
one). `/data` names the realm, requests take its slug: `toRealmSlug`. Its rows go by Blizzard's
id, because a dead Hardcore character's name can be taken again. An edit sends the `blizzardId` of
the members that stay: the backend looks a Hardcore character up by name otherwise, and drops one
that Blizzard no longer has.
Its talents open in Wowhead's calculator from `model/talent-trees.json`, which
`scripts/classic-talent-trees.mjs` regenerates. Two of its characters can be compared
(`components/view-detail/compare/`), which no other game has.
Guild ladders are checked with the mode, and each mode of a guild has its own ladder.
A game must not import another game (ESLint enforces it); a Warcraft game may import
`src/games/wow/`, and that code must not import any one Warcraft game.
A game's URL slug and the name the backend expects in `?game=` can differ
(`wow-forever` / `wow_forever`): `GAMES` in `shared/game/game.ts` carries both.

- `src/app/App.tsx` — pure routing shell, no data logic
- `src/app/App.css` — global layout. The background gradient and footer live in the
  `app-layout` div. **Do not add backgrounds or `min-height: 100vh` to page containers.**
  Pages use the shared `.page` / `.page-inner` wrappers, which grow to fill the shell.
- `src/shared/game/game-layout.tsx` — the header over every page of a game: the games in a
  strip (`GameSwitcher`, flush tabs, the current one lit in its colour; it scrolls sideways on
  a phone) and the site's bar under it (`AppBar`: the brand, then the account menu or Sign in).
- `src/styles/app/theme.css` — the design system: self-hosted fonts, colour tokens,
  motion tokens, the CSS reset, and the shared `.num` / `.eyebrow` / `.score-*` helpers.
  See "Design system" below. Components consume tokens; they don't hardcode values.
- Per-game themes are opt-in. `GameLayout` sets `<html data-game="<slug>">`, and a game
  that wants its own look adds a `<slug>-theme.css` in its folder with a
  `:root[data-game='<slug>']` block redefining only the tokens it changes, imported in
  `src/styles/index.css`. Games without one use the default; today every game has one. WoW Retail
  has one (Midnight: a violet-black ground, violet instead of cyan as `--beacon`, and the
  Sunwell's pale gold as `--gold`), WoW Forever has one
  (leather and parchment, gold instead of cyan as `--beacon`, and two type families only:
  Marcellus as `--font-display` for names and titles, the system sans for the rest,
  numbers included), and WoW Classic one per mode: Hardcore's ash and embers, the default, and
  Era's parchment, set by `data-classic-mode='era'` on `<html>` (`useClassicModeTheme`, from the
  ladder's page and the signed-out landing's example). Era is the only light one, so shared
  components must take every colour from a token. League of Legends is Hextech, as Riot's
  client: night blue, gold as `--beacon` and for frames (`--frame`), the client's blue-green
  and red as `--up` and `--down` (a win and a loss), and Cinzel as `--font-title` for titles
  only. Tier colours come from `data-tier` (`lol/components/shared/tier-colors.css`).
  It is on `<html>`, not a wrapper div, so the theme reaches Radix dialogs portalled into
  `<body>`.
- `src/shared/api/httpClient.ts` — two request tiers:
  - `serviceGet` / `serviceRequest` — service token, public data. The token ships in the
    bundle, so anyone can read it: nothing only an owner may do goes with it
  - `userRequest` / `userRequestVoid` — user JWT, with 401 refresh + request queueing
- `src/features/views/hooks/` and each game's `hooks/` — one hook per **screen
  concern** (`useViewsData`, `useSyncView`; WoW: `useViewDetail`, `useCreateViewForm`,
  `useEditViewForm`, `useStaticData`; LoL: `useCreateLolViewForm`, `useEditLolViewForm`;
  Forever: `useCreateForeverViewForm`, `useEditForeverViewForm`; Classic:
  `useCreateClassicViewForm`, `useEditClassicViewForm`). The three Warcraft create forms are
  built on `useCreateWowLadder` (`src/games/wow/hooks/`); each keeps its own dialog. Shared by every game
  but WoW: `useLadderData` (a ladder's rows and snapshot). Every game's ladder page leaves a
  missing ladder with `useLadderUnavailable`. Editing a ladder is shared by all:
  `useEditEntitiesForm` (the dialog) and `useSaveEntities`;
  so are creating one (`createLadder`) and checking that an entity or a guild exists
  (`checkEntity`, `checkGuild`), in `src/features/views/api/`.
- `src/features/views/components/shared/` — cross-screen UI parts and their mechanics
  (`verification-badge`, `pager`, `name-search` (matching in `model/name-search.ts`, case- and
  accent-insensitive), `form-dialog`, `edit-members-list` (searched and paged past 10),
  `entity-rows-list` (the rows being added, scrolled past 5; Enter adds one), `dialog.css` / `dialog.ts`, `form-controls.css`,
  `ladder-empty-state`). Not in `hooks/`, which is reserved for screen concerns.
- `src/features/views/api/viewQueries.ts` — the shared query keys and fetch functions;
  game-only ones live in the game's `api/` (e.g. `wowStatic` in `games/wow/retail/api/wow-static.ts`)

### Query keys

| Key | Notes |
| --- | --- |
| `["views", "own"]` | User JWT, only when authenticated, cleared on logout |
| `["views", "followed"]` | The ladders of others the user follows, through `useFollowedViews`. Same rules as the own ones, but never paged and `staleTime: 0`: their owners can delete them at any time |
| `["view", id]` | User JWT, owner-only. The landing seeds it with the clicked `SimpleView`; fetched only when the detail is entered by URL. Read through `useView` for `owners` / `isGuild` |
| `["viewData", id]` | Live data; polls every 2s while any character has `score === null` |
| `["viewCachedData", id]` | Previous snapshot, `staleTime: Infinity` |
| `["wowStatic"]` | Season + dungeon list, `staleTime: Infinity` |
| `["characterSearch", game, text]` | The character search of `wow` or `wow-forever`, by the text typed. Background: the page's spinner ignores it |
| `["character", game, key]` | One character's saved data, by `name\|realm\|region` in Retail and `name\|surname\|region` in Forever; a sync writes its answer here |

Global default `staleTime` is 5 minutes (`src/app/queryClient.ts`).

### Character search (Retail)

`CharacterSearch` (`games/wow/retail/components/character-search/`) looks up any character, signed in
or out, from the site's bar on every Retail page: `App.tsx` hands it to Retail's `GameLayout`.
A name offers the characters the backend has; `name-realm` offers any realm, saved or not, three at
most, and finishes the first one in grey: Tab takes it. A realm in both regions also needs its region
(`thrall-zuljin-eu`). Names have no hyphens, so the first one ends the name. While there is no data the search bar shows it is loading, or why it failed; the popup
opens only with a character to show. Opening a character reads `GET /entities/data`, and syncs it (`POST /entities/sync`,
which answers when done, with no operation to poll) only if it has no data or it is over 15 minutes
old. The sync is a mutation started once per opening (`useSyncedCharacter`), so neither a refocus nor a retry
repeats it, and its answer goes to that character's own query key, so closing the popup halfway can't
show it in the next one. The 15 minutes are a rule of the backend, repeated in
`games/wow/model/character-sync.ts`. Don't use `GET /entities` for this: it syncs through the queue.

### Character search (WoW Forever)

`ForeverCharacterSearch` (`games/wow/forever/components/character-search/`) does the same in Forever's
bar, by `name surname-region` (a space works too), and a region only counts after a surname. The ruleset
isn't asked for: Blizzard finds a character without it, and answers it. With name
and surname typed it also offers to look the character up in every region where it isn't saved, even while
the search is running or failed. Tab writes the next region (EU, NA, KR, TW), a click or a tap on its button
opens it, and Enter without a region writes the first one instead of looking up. It never says a character
doesn't exist before asking Blizzard. The popup shows the
ladder's `CharacterPanel`. What is the same in both games is in `games/wow/`: `useSyncedCharacter` (load,
sync once, keep the old data on failure), `useCharacterMatches`, `model/character-sync.ts` and
`components/character-search/`; each game hands them its own keys, requests and messages.

In both games, a saved character in the list also shows the `summary` the search answers, from its last saved
data: class and score (unless it is 0) in Retail; class, level and ruleset in Forever. Without one it shows only who it is, and
still opens.

### Auth

`bootstrapAuth()` runs in `index.tsx` *before* first render, refreshing the stored token
so no expired access token ever reaches the app. Only the refresh token is persisted;
the username is decoded from the access token's JWT payload.

Accounts are by request: `/signup` sends an email address, an admin approves it in
osborno-gestiones, and the email's link opens `/signup/complete#token=…`, which creates the
account and signs in. The route is the backend's `REGISTRATION_URL`, so the two change together.

A forgotten password goes the same way: `/password-reset` asks for the email and always gives
the same answer, so it doesn't reveal who has an account. The email's link opens
`/password-reset/complete#token=…` (the backend's `PASSWORD_RESET_URL`), which changes the
password, signs out and goes to `/login`. The 15 minutes between two emails are a fixed rule of
the backend, repeated in `auth/model/another-link.ts`.

`/account` shows the signed-in user their email, the ladders they own and how many they follow in each
game, and lets them change their password. That ends every session, so the app signs them back in
on this device with the new one. The limit of 2 own ladders per game is a rule of the backend,
repeated in `account/model/game-ladders.ts`; admins have none. The page belongs to no game, so
its bar gets the game they came from, in the link's state, for "New ladder" and "Sign out".

`BrowserRouter` has `useTransitions={false}` in `index.tsx`: page changes must not wait behind
other updates. Otherwise signing out from `/account` ends the session before the page is left,
and the page sends the visitor to `/login`.

The account pages keep the default theme, whichever game the visitor comes from.

Migrating to httpOnly cookies is deferred — it needs backend changes that another
project (osborno-gestiones) also depends on.

## Design system

Three rules carry most of it:

**The rarity ramp is the colour system.** Grey → green → blue → purple → orange mirrors
WoW item quality, and `getScoreTier` already maps M+ score onto it. It drives score
text, the ladder row spine, and the expanded panel accent. Colour here means something —
don't use a ramp colour decoratively.

**Cyan (`--beacon`) means "this responds to you"** — focus rings, hover and active
states, the primary action, the active tab. It appears on ~20 rules because every hover
state uses it; what it must never do is sit on static content. (The one deliberate
exception is the loading spinner, where it reads as "the app is working".) It used to be
scattered across decoration, which is why nothing stood out.

**Two motion tokens cover every state change.** `--motion-base` (0.18s) and
`--motion-fast` (0.15s) in `theme.css` replace what used to be 68 hand-written durations
across 15 files. Every hover, focus and state transition uses one of them.

The durations that stay literal are deliberately **not** part of that scale, because each
does a job of its own: spinner loops (`1s linear`), the views-list row stagger
(`40ms` / `220ms`), dialog entrances. If you find yourself reaching for
`var(--motion-base)` on something that isn't "the interface reacting to the pointer or
keyboard", write the literal instead.

Typography is three faces: `--font-display` (Saira Condensed) for headings and character
names, `--font-data` (IBM Plex Mono, via the `.num` class) for every number that gets
compared against another number, and `--font-ui` (system) for labels and prose. The fonts
are self-hosted `woff2` in `src/assets/fonts/`, latin subset only, ~67KB total — no CDN.

## UI mechanics that are easy to get wrong

These are the traps that have already cost time. Each one has a comment at the site;
this is the index.

### Never put a `transform` on `.dialog-panel`

A `transform` makes an element the **containing block for every `position: fixed`
descendant**. The realm list and the character menu are both `position: fixed` and
position themselves against the viewport, so a transform on the panel sends them to
coordinates relative to the panel instead — the list lands hundreds of pixels adrift.

The panel is therefore centred with `inset: 0; margin: auto; height: fit-content`, and
its entry animation is a **fade only**. Not even mid-animation: a user can focus the
realm field well inside the animation's duration.

### Dialog behaviour comes from Radix, not from us

Every modal (`form-dialog`, the frame of every game's create and edit dialogs;
`sync-error-dialog`; `matchup-dialog`) is
`Dialog.Root` → `Dialog.Portal` → `Dialog.Overlay` + `Dialog.Content`. Focus trap, focus
restore, scroll lock (`react-remove-scroll`), `aria-modal`, Escape and outside-click all
come from Radix. `dialog.css` is **look only** — it exists so they cannot drift
apart again.

Don't hand-roll `body.style.overflow` or a keydown listener in a dialog. That was the
previous approach and it leaked: the background scrolled behind an open dialog.

### Escape ordering inside a dialog

Radix listens for Escape in the **capture phase on `document`**, so a popup nested in a
dialog cannot stop the event from reaching the dialog first — bubble-phase
`stopPropagation` is too late. The dialog has to ask instead:

```tsx
onEscapeKeyDown={(e) => { if (hasOpenPopupInside(panelRef.current)) e.preventDefault(); }}
```

`hasOpenPopupInside()` (`shared/dialog.ts`) looks for an open `[role="listbox"]` **within
the panel** — scoped, not document-wide, so a listbox elsewhere on the page cannot swallow
this dialog's Escape. The nested popup therefore has to render inside the panel;
`RealmSelect` is deliberately not portalled. Escape closes the list first; a second press
closes the dialog.

### Reach for the Radix primitive before hand-rolling a popup

Both menus in the app are `@radix-ui/react-dropdown-menu`: the account menu in
`shared/components/account-menu.tsx` (in the site's bar) and the character menu in the
ladder. The character menu used to be hand-rolled, and the gap showed — it advertised `role="menu"` while having **no arrow-key
navigation**, no focus return and no horizontal collision handling. Radix brings all of
that, plus portalling past `.ladder-card`'s clipping.

Two consequences worth knowing:

- An open Radix menu is **modal**: it sets `pointer-events: none` on `document.body`. In
  tests, `userEvent.click(document.body)` therefore needs `{ pointerEventsCheck: 0 }` —
  the inertness is the behaviour under test, not an obstacle to it.
- The global `:focus-visible` rule in `theme.css` outlines the highlighted item at a 2px
  offset, so a menu must have **padding rather than `overflow: hidden`**, or the ring is
  sliced into a stray line. `.char-menu-dropdown` and `.user-menu-content` both use
  `padding: 0.25rem` with rounded items.

`RealmSelect` is the one popup still positioned by hand, because Radix has no combobox
primitive (its Select does not filter). Its positioning encodes two rules worth keeping:

- **Measure the popup, never hardcode its height.** The old character menu assumed 84px
  and actually rendered at 70px, so it flipped 14px too early. A hardcoded height goes
  stale the moment someone adds an item.
- **`useLayoutEffect`, not `useEffect`.** The list is `position: fixed` with no placement
  until the effect runs. Measuring after paint shows it once at its static position before
  it snaps under the input — a visible flash on first open.

A corollary: the list's `max-height` belongs in **CSS**, not in the placement maths. If the
cap is applied inline after measuring, the first measurement sees an unbounded element and
the flip decision is wrong. `.realm-options` sets `max-height: 12rem` in CSS for exactly
this reason.

### No nested interactive elements

Rows that are clickable *and* contain a control are a real `<button>` with the control as
its **sibling** — never a `div[role="button"]` wrapping a `<button>`. That shape is invalid
ARIA and, worse, makes the inner control unreachable by keyboard because the row swallows
Enter and Space.

Both list rows follow this: `.ladder-row-toggle` (with the character menu beside it) and
`.view-row-open` (with the delete control beside it). Using a real button also removes the
hand-rolled `role`, `tabIndex`, `aria-disabled`, keydown handler and `stopPropagation`
guard — the platform already does all of it.

One consequence: focus lands on the inner button, so row-level cues key off
`:has(.view-row-open:focus-visible)` and the default ring is suppressed there. The focus
indicator is the cyan spine plus the lifted background, matching hover.

### Realm select keyboard contract

`RealmSelect` is a combobox inside a form inside a dialog, which makes key handling
delicate:

- **Enter must never reach the surrounding form.** An open list means the user is picking
  a realm, not submitting the dialog. Enter is always `preventDefault()`ed.
- **Escape closes the list, not the dialog** — see "Escape ordering" above.
- Arrow keys wrap; typing re-filters and resets the highlight to the best match.
- Ids are **per-instance via `useId()`**. The create dialog renders one `RealmSelect` per
  character row, so `aria-controls` / `aria-activedescendant` would otherwise collide.

### views-list column alignment

`.views-list-container-box` defines `--row-pad-x`, `--row-gap` and `--row-actions-w`. The
count column's position falls out of those three, and the header label reuses them via
`calc()` instead of a hand-tuned padding, so it stays over the numbers at every breakpoint.

`.view-row-actions` reserves its width whether or not the delete control renders — it only
appears on ladders you own, and without the reservation the count column shifts between
rows.

## Vocabulary: the API and the UI use different words

This is the single biggest source of confusion. **Both are correct** — use UI wording in
user-facing strings, API wording in types and network code. Do not "unify" them.

| API / code | UI |
| --- | --- |
| `view` (`SimpleView`, `viewKeys`, `/views/:id`) | "ladder" |
| `entity` (`entitiesIds`, `WowEntityRequest`) | "character" |

### Two different async systems — do not conflate

- **Operation** — the result of any *write* (create/update/delete a view). The write
  returns `{id}`; poll `/operations/:id` until the status leaves `PENDING`. 2s × 30;
  creating a ladder has its own limits (`model/ladder-wait.ts`).
- **Task** — the manual **Sync** button only. `POST /tasks` with
  `CACHE_GAME_VIEW_DATA_TASK`, poll `/tasks/:id` every 5s, within the same limits as
  creating a ladder. The server may respond with a `retryAfter` cooldown (persisted in
  `localStorage` under `alcaland:cooldown:<viewId>`).

### `data` vs `cached-data`

`/views/:id/data` is current; `/views/:id/cached-data` is the **previous snapshot**. The
app renders both to show movement — rank change and score delta. Rank change compares only
those in both (`placesMoved` in `src/features/views/model/places-moved.ts`; LoL, where equal LP
shares a place, has its own in `model/ladder.ts`), so joining or leaving a ladder moves nobody
else.

### Ownership

- **own** — the user's ladders, user JWT; editing requires `username` in `view.owners`. The landing
  lists only these; logged out each game shows instead what the site does, with a made-up
  example ladder (`wow-intro.tsx` and the like). (Featured ladders were removed until the backend
  supports them.) Signed in with no ladder yet, the page shows the game's own `EmptyState`, which
  every game hands `ViewsPage` (`wow-first-ladder.tsx`, `forever-first-ladder.tsx`,
  `classic-first-ladder.tsx`, and `lol-first-ladder.tsx`, without a guild): the ways to start as
  cards (`features/views/components/first-ladder/`) beside the game's example ladder, each card
  opening the create dialog already in its mode (`CreateDialogProps.start`, read by
  `createModeOf` in `games/wow/model/create-mode.ts`). Classic's, like its intro, dresses the
  page in the mode its example shows.
- **shared** — a guild has a single ladder, with every user who added it as an owner. Creating it
  again joins it (`src/games/wow/hooks/useSubmitLadder.ts`: same `POST /views`, told apart by the
  operation's `type`), and deleting it only takes the user out; the last owner to leave deletes
  it. Nobody can edit one, the backend keeps it in step with the roster.
  Both can be done from the ladder itself too. Its header shows one main action per user:
  Edit for its owners, and `LadderAction` for anyone else, Join when `/data` brings a `group`
  (the guild) and Follow on other ladders (pressed, as Following, once followed). Only owners get
  Sync: the backend syncs every ladder on its own. Last is `LadderMenu`: Copy link for anyone,
  a button of its own when it is all there is; for its owners a "⋯" menu with it, Invite an
  owner… (not on a guild's) and Leave or Delete as the list does (`isShared`), asking first when
  it would delete.
  What Join asks for is the game's: each Warcraft game's `toGuildLadder` (in its `api/`), which
  its page hands to `ViewDetailHeader`.
- **invited** — any other published ladder gets more owners by invitation: Invite an owner…, in its menu,
  gives a link `/{game}/{viewId}?invite={token}`, good for one person within the hour. Opening it
  shows `AcceptInvitationDialog` (`POST /views/{id}/invitations/accept`, the same join operation as a guild's).
  Not now only takes the token off the link. From the list, an owner of a ladder others own too
  leaves it instead of deleting it (`isShared`).

## Mythic+ jargon appearing in types

- **keystone / `keyLevel`** — dungeon difficulty; higher = more score
- **`dungeonTimeMs`** — the dungeon's time limit; beating it is "timing the key"
- **`upgrades`** — 0–3, rendered `+`/`++`/`+++`; 0 means depleted
- **score** — raider.io Mythic+ rating, colored in tiers by `getScoreClass` mirroring
  WoW item-rarity colors
- **affixes** — weekly rotating run modifiers

## Decisions worth knowing

### A character just added to a Retail ladder has a negative id

The ladder tells its rows apart by `WowProfile.id`, the **real backend entity id**. A
character added in the edit dialog has none until it syncs, so `useEditViewForm` gives it a
**negative** one: the backend only ever issues positives, so they cannot collide. The id
stays on the client: the save sends name, region, realm and alias only.

### Entity verification returns three lists

`POST /entities/exists` returns `exist`, `nonExisting`, and `unchecked` — the last
meaning the backend *could not determine* the answer. `verifyEntity` collapses these to
`'valid' | 'invalid' | 'unverified'`, with `unchecked` mapping to `unverified` (same
meaning to the user: `?` badge, saving still allowed).

If `unchecked` ever needs to *block* saving, give it its own status rather than
overloading `unverified`. Any mock of this endpoint must include all three keys —
omitting `unchecked` makes `.some()` throw, which the surrounding `catch` silently turns
into `unverified`.

### Dungeon icons come from the backend, not the repo

Icons were once 8 `.webp` files in `src/assets/dungeons/` plus a hardcoded
`short_name → image` map. That required hand-adding files and editing the map every
season (~4-5 months), and forgetting broke the dungeon grid.

Now `Dungeon.icon` is rendered directly. The accepted tradeoff: the browser hotlinks
raider.io's CDN. Reasonable here because the app already depends entirely on raider.io
for its data — if that CDN is down there are no scores to show anyway.

Two constraints this creates:
- The backend must return a **stable** URL — no signed tokens or cache-busting params,
  or browser caching breaks and images refetch.
- `icon` is typed non-nullable and neither call site guards it, so a 404 renders a
  broken-image glyph. There is no `onError` fallback yet.

## Testing notes

**Where a test goes.** Each level has one job:

- `acceptance/features/` — what a user can do, journey by journey, written as the product
  would tell it: create a ladder, open it, delete it, see its members and a member's
  details, edit it, sync it, page through it, share it; guild ladders for the WoW games;
  logging in. One folder per game (`wow/`, `wow-forever/`, `wow-classic/`, `lol/`) and `account/` for what
  isn't a game's, a file per journey, the same file names in every game. A redesign should
  only cost these tests their selectors.
  - Every game proves every ladder journey in its own folder, even though the journeys
    are the same: the behaviour is shared, but each game wires it on its own, so one game
    passing says nothing about the others. `features/ladder-journeys.spec.ts` lists the
    journeys and fails when a game lacks one.
  - Each journey reads on its own, top to bottom, with the game's real words. Repeat it per
    game rather than share it: a layer of per-game adapters was tried and dropped, because
    reading a failure meant reading four files.
  - `mocks/ladders.ts` is the backend behind them: it keeps state (an operation finishing, a
    sync bringing new members) and what the app sent. Its answers are typed with the app's
    own types, and what the app sends with `LadderRequest<E>`, written down there as the
    contract because the app builds it inline; assert with `satisfies LadderRequest<…>`.
- `acceptance/layout/` — the few visual rules the app must keep, and only those that broke
  before or would really hurt. Each file opens with the rule it protects and why. Assert
  relations ("doesn't overlap", "fits", "no sideways scroll"), never exact pixels, and no
  screenshot comparisons: CI renders fonts on Linux, not macOS. A design tweak doesn't earn
  a layout test.
- Vitest + Testing Library — how a component behaves: what it shows for given data, keys,
  focus, a dialog's own rules. Most tests belong here.
- `acceptance/mocks/` — mocks by the same split: `account.ts`, `views.ts` (every game's
  ladder list), and one file per game.

Playwright runs the two folders as the `features` and `layout` projects
(`pnpm test:acceptance --project=layout`); CI runs both.

**jsdom has no layout engine.** Every measurement reads zero: `getBoundingClientRect()`,
`offsetHeight`, and so on. Anything that depends on real geometry — popup flipping, column
alignment — can only be verified in a browser, so verify it with Playwright rather than
adding defensive code to satisfy a unit test.

jsdom also ships no `scrollIntoView`; `src/test/setup.ts` stubs it on `Element.prototype`
rather than having components guard the call.

**A ladder row exposes two buttons carrying the character's name**: the row toggle, whose
accessible name is the whole row (`"1 Arthas Tarren Mill EU 2,500"`), and the menu trigger,
labelled `"Open Arthas on another site"`. `getByRole('button', { name: /Arthas/ })` matches
both — scope to `.ladder-row-toggle`. Testing Library's `getByText` is unambiguous here
(one `<p class="ladder-character-name">`); Playwright's is not, and needs the same scoping.

**`acceptance/` has its own `tsconfig.acceptance.json`**, run by `pnpm typecheck:acceptance`
and in CI before the acceptance tests: `tsconfig.json` only includes `src`, and Playwright
transpiles without checking types, so errors there would otherwise surface only in the
editor.

**Playwright hardcodes port 5173 with `reuseExistingServer` locally.** If a plain
`pnpm dev` is already running there, the acceptance suite will silently reuse it — and
that server is *not* in `--mode acceptance`, so the API mocks are absent and tests fail
for the wrong reason. Don't kill the existing server; run against another port with a
config that overrides `baseURL` and `webServer`.

## Build & deploy

Deployed to Vercel (`alcaland-ranks.vercel.app`). `vercel.json` has the SPA fallback, the
`/modelviewer/*` proxy to Wowhead and the rewrite of `/wowhead-item/*` to
`api/wowhead-item.ts`, which the dev server runs too.

`netlify.toml` only cancels Netlify's builds. Delete it once the old Netlify site is gone.

Vercel gotchas:

- Vercel doesn't bundle the function's `.ts` imports (not even as an Edge function), so
  `vercel.json` ships them with `includeFiles` and Node 24 runs them as TypeScript. A new
  import from `api/` needs adding there too.
- `vercel.json` also sends the security headers. The dev server doesn't, so what they block only
  shows on a deploy.
- `VITE_*` env vars are baked in at build time: after changing one in Vercel, redeploy.
  Production and Preview take the production backend's values, not the local `.env` ones.
- Every PR gets a preview deploy behind Vercel login; `main` deploys production.

## Known rough edges

- `authApi.ts` logout swallows errors — the server session may outlive the local one
- JWT in localStorage — a documented tradeoff, hard to avoid in a pure SPA
