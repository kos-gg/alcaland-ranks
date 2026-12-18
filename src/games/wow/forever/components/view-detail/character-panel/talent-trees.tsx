import { useState } from 'react';
import { ForeverCharacter, WowTalentGroup } from '@/games/wow/forever/api/forever-types.ts';
import { formatCharacterName } from '@/games/wow/forever/model/character.ts';
import { wowheadTalentCalc } from '@/games/wow/forever/model/talents.ts';
import '@/games/wow/components/create-mode-toggle.css';
import '@/shared/components/loading-ring.css';
import './talent-trees.css';

const pointsOf = (group: WowTalentGroup) =>
  group.specializations.reduce((points, tree) => points + tree.points, 0);

const mainTreeOf = (group: WowTalentGroup, position: number) =>
  pointsOf(group) > 0
    ? group.specializations.reduce((main, tree) => (tree.points > main.points ? tree : main)).name
    : `Spec ${position + 1}`;

/** The character's talent trees, in Wowhead's calculator, with a toggle between specs under dual spec. */
export function TalentTrees({ character }: Readonly<{ character: ForeverCharacter }>) {
  const name = formatCharacterName(character);
  const groups = character.talentGroups?.filter((group) => group.active || pointsOf(group) > 0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shownIndex = selectedIndex ?? Math.max(0, groups?.findIndex((group) => group.active) ?? 0);
  const shown = groups?.[shownIndex];
  const spent = shown && pointsOf(shown) > 0;
  const calc = shown && wowheadTalentCalc(character.characterClass, shown.specializations);
  // The build last loaded: a new one loads its page again.
  const [loadedCalc, setLoadedCalc] = useState<string | null>(null);

  return (
    <section aria-label={`Talents of ${name}`}>
      {groups && groups.length > 1 && (
        <div className="create-mode-toggle talent-trees-specs" role="group" aria-label="Spec">
          {groups.map((group, index) => (
            <button
              key={index}
              type="button"
              className={`create-mode-btn${index === shownIndex ? ' create-mode-btn--active' : ''}`}
              aria-pressed={index === shownIndex}
              onClick={() => setSelectedIndex(index)}
            >
              {mainTreeOf(group, index)}
              {group.active && ' · Active'}
            </button>
          ))}
        </div>
      )}
      {!shown && <p className="character-panel-missing">Talents haven't synced yet.</p>}
      {shown && !spent && <p className="character-panel-missing">No talent points spent yet.</p>}
      {spent && !calc && (
        <p className="character-panel-missing">These talents can't be shown on Wowhead yet.</p>
      )}
      {spent && calc && (
        <div className="talent-trees-window">
          {loadedCalc !== calc && (
            <div className="talent-trees-loading" role="status">
              <div className="loading-ring" />
              <span className="sr-only">Loading the talents from Wowhead…</span>
            </div>
          )}
          <iframe
            className="talent-trees-calc"
            src={calc}
            title={`Talents of ${name} on Wowhead`}
            onLoad={() => setLoadedCalc(calc)}
          />
        </div>
      )}
    </section>
  );
}
