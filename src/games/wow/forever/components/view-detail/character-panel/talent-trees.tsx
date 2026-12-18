import { useState } from 'react';
import { ForeverCharacter, WowTalentGroup } from '@/games/wow/forever/api/forever-types.ts';
import { formatCharacterName } from '@/games/wow/forever/model/character.ts';
import {
  pointsOf,
  specName,
  specsToShow,
  wowheadTalentCalc,
} from '@/games/wow/forever/model/talents.ts';
import { specImage } from '@/games/wow/forever/spec-images.ts';
import '@/games/wow/components/create-mode-toggle.css';
import '@/shared/components/loading-ring.css';
import './talent-trees.css';

interface SpecLabelProps {
  characterClass: string;
  spec: WowTalentGroup;
  position: number;
}

/** The spec's tree icon and name; the active one's icon lit, the other's dimmed. */
function SpecLabel({ characterClass, spec, position }: Readonly<SpecLabelProps>) {
  const name = specName(spec, position);
  return (
    <>
      <span
        className={`talent-spec-icon${spec.active ? ' talent-spec-icon--active' : ''}`}
        title={spec.active ? 'Active spec' : undefined}
      >
        <img src={specImage(characterClass, name)} alt="" />
      </span>
      {name}
      {spec.active && <span className="sr-only">, active</span>}
    </>
  );
}

/** The character's talent trees, in Wowhead's calculator, with a toggle between specs under dual spec. */
export function TalentTrees({ character }: Readonly<{ character: ForeverCharacter }>) {
  const name = formatCharacterName(character);
  const groups = character.talentGroups && specsToShow(character.talentGroups);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const shownIndex = selectedIndex ?? 0;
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
              className={`create-mode-btn talent-spec${index === shownIndex ? ' create-mode-btn--active' : ''}`}
              aria-pressed={index === shownIndex}
              onClick={() => setSelectedIndex(index)}
            >
              <SpecLabel characterClass={character.characterClass} spec={group} position={index} />
            </button>
          ))}
        </div>
      )}
      {groups?.length === 1 && (
        <div className="create-mode-toggle talent-trees-specs">
          <span className="create-mode-btn create-mode-btn--active talent-spec talent-spec--alone">
            <SpecLabel characterClass={character.characterClass} spec={groups[0]} position={0} />
          </span>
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
