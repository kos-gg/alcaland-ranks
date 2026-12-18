import { useState } from 'react';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';
import { formatCharacterName } from '@/games/wow/forever/model/character.ts';
import {
  activeSpecIndex,
  pointsOf,
  specName,
  specsToShow,
  wowheadTalentCalc,
} from '@/games/wow/forever/model/talents.ts';
import '@/games/wow/components/create-mode-toggle.css';
import '@/shared/components/loading-ring.css';
import './talent-trees.css';

/** The character's talent trees, in Wowhead's calculator, with a toggle between specs under dual spec. */
export function TalentTrees({ character }: Readonly<{ character: ForeverCharacter }>) {
  const name = formatCharacterName(character);
  const groups = character.talentGroups && specsToShow(character.talentGroups);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shownIndex = selectedIndex ?? (groups ? activeSpecIndex(groups) : 0);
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
              {specName(group, index)}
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
