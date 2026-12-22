---
name: talent-trees
description: How alcaland-ranks shows WoW Forever and Classic talents in Wowhead's embedded talent calculator, and how to size, fix or change it without cutting the trees. Use when touching talent trees, the Wowhead talent-calc iframe, its window or height, talent-trees.json, the talent build code, or when talents show cut, blank, with lost points or "can't be shown on Wowhead".
---

# Talent trees (Wowhead's calculator)

Forever and Classic do not draw their own talent trees. They frame Wowhead's calculator, opened on the character's build.

## Where things are

| | Forever | Classic |
|---|---|---|
| Component | `src/games/wow/forever/components/view-detail/character-panel/talent-trees.tsx` (+ `.css`) | `src/games/wow/classic/components/view-detail/character-panel/talent-calc.tsx` (+ `.css`) |
| URL builder | `src/games/wow/forever/model/talents.ts` | `src/games/wow/classic/model/talents.ts` |
| Tree table | `src/games/wow/forever/model/talent-trees.json` | `src/games/wow/classic/model/talent-trees.json` |
| Regenerate table | `node scripts/forever-talent-trees.mjs` | `node scripts/classic-talent-trees.mjs` |

The build code shared by both lives in `src/games/wow/model/talent-build.ts`.

Forever's characters bring `talentGroups`: the active spec and, with dual spec, the other, each with its trees (`specializations`). The panel opens the active one; when the other has points spent, a toggle switches between them, each button named after its tree with the most points and the active one marked by a lit icon (title "Active spec") and screen-reader text. Classic's characters still bring a single `talents`.

## The URL and the build code

- Use the **embed** route, `https://www.wowhead.com/<forever|classic/en>/talent-calc/embed/<class>/<build>`. Only that route can be framed: the normal page sends `X-Frame-Options: DENY`.
- The build has one digit per talent, its rank, in Wowhead's order. Trees go in the class's tab order, and each tree's talents run by row, then column. Trailing zeros are trimmed and the trees are joined with `-`.
- **Forever needs Wowhead's `hashVersion` in front of the build** (for example `vkndmh…`). Without it, Wowhead treats the code as an old layout and the points are lost. The `hashVersion` is stored in `talent-trees.json`.
- When Wowhead changes the trees, regenerate the table with the script. Wowhead's tree ids are not in its data file; the scripts hard-code them from Wowhead's `global-core.js`.
- `wowheadTalentCalc` returns null when the class or a talent is missing from the table. The UI then says "These talents can't be shown on Wowhead yet". If that shows for a real character, the table is out of date: regenerate it.

## Sizing: what was learned the hard way

The iframe is another site's page, so it cannot be measured from our side. Follow these facts:

1. **Wowhead lays the three trees side by side at a fixed width of about 44rem (704px).** If the frame is narrower, they must scroll sideways (`overflow-x: auto` on the window, `min-width: 44rem` on the iframe). Never cap the frame at or below that width: when it was capped at 44rem on desktop, the third tree was cut.
2. **Wowhead draws the trees bigger on desktop than on a phone. A wider frame does not make them bigger.** What changes between screens is the height they need:
   - a phone needs about 420px of window;
   - a desktop needs about 500px for all seven rows. Classic trees have seven rows; Arms' last row, with Mortal Strike, is the one that gets cut.
3. **Wowhead leaves empty space under the trees.** So the iframe is taller than the window, and the window cuts that space off with `overflow: … hidden`. The iframe must also stay taller than its own content, or it scrolls inside and its scrollbar pushes the last tree out.
4. Forever's values today (`talent-trees.css`):
   - by default, window 420px and iframe 530px;
   - from `@container (min-width: 56rem)` (the character panel is the container), window 520px and iframe 620px.

   If you change one height, check the other.

## Checking it

- **No headless browser can check this.** Wowhead's CloudFront returns 403 or a challenge ("Max challenge attempts exceeded") to headless browsers, so Playwright screenshots show the talents blank.
- Ask the user for a real-browser screenshot and their browser window size, ideally both desktop and phone. Measure the trees on the screenshot (header, rows about 60px apart, last row) before changing heights.
- The layout acceptance test `acceptance/layout/forever-character-panel.spec.ts` checks the trees don't scroll sideways on a wide screen. It cannot check their height.

## Before changing anything

- State which of the facts above the change relies on. If the user's screenshot contradicts one, trust the screenshot and update this skill.
- Keep the loading ring over the iframe until `onLoad`. Wowhead's page is blank until it has loaded.
