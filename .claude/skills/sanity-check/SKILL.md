---
name: sanity-check
description: Review alcaland-ranks code against its coding rules (CODING_RULES.md) — what is shared vs game-specific, duplication, rules hidden in components, readability, SOLID — and propose fixes before changing anything. Use when the user asks for a sanity check, a review of duplication, coupling between games, SOLID or code quality, or to check a merged PR against the rules.
---

# Sanity check

Review the code against `CODING_RULES.md`, report, and change nothing until the user agrees.

## 1. Scope

- After a feature or a merged PR: the files it changed (`git diff --name-only <base>...HEAD`),
  and the shared code they use.
- "Sanity check" with nothing else: the game or area being worked on; the whole of `src/` when
  asked about every game.

## 2. Where to look

Go through each, with `grep` where it helps:

1. **Shared code that knows a game**: game ids, types, modes or request shapes in `features/`,
   `shared/`, or in `games/wow/` for one Warcraft game
   (`grep -rnE "wow_classic|WOW_CLASSIC|wow_forever|'LOL'|Classic|Forever|Retail|Riot" src/features src/shared`).
   Registries (`game.ts`, `App.tsx`, the `Game` type) are expected.
2. **Shared screens with slots**: a shared component or hook taking render props, many options
   or generics so each game can bend it. It belongs to the games.
3. **True duplication**: the same rule or mechanism written in several games, identical in each.
   Similar screens or filters are not duplication: they are each game's.
4. **Rules inside components**: counting, choosing, naming or deciding written in a component or
   page instead of a tested function in `model/`.
5. **Readability**: a component that does several things, a file with more than one component,
   names that say how rather than what, comments repeating the code, dead code left behind.
6. **CSS**: a class without its game's prefix, or one component borrowing another's classes.
7. **Tests**: a rule without a unit test; tests hidden behind adapters or shared setups.

## 3. Report

In the user's language, short:

- **What already follows the rules**, briefly, with the evidence.
- **What does not**: each with where (`file:line`), why it breaks a rule, and what it would cost
  to keep as is. Leave out what is only taste.
- **The proposal**: one commit per point, in order. Each says what moves where and that nothing
  visible changes (or what does).
- End by asking which to apply.

## 4. Applying it

Only after the user agrees, one commit at a time (the `commit` skill), each passing everything in
"Before calling it done" in `CODING_RULES.md`. Update `PROJECT_CONTEXT.md` and the `add-game` skill
when what they say changes.
