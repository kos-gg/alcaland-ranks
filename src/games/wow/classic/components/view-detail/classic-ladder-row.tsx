import { CSSProperties, useId, useState } from 'react';
import { CheckSquare, ChevronDown, Square } from 'lucide-react';
import { CLASS_TEXT_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';
import { LadderEntry } from '@/games/wow/classic/model/ladder.ts';
import { compactTimeSince } from '@/games/wow/model/last-login.ts';
import { CharacterIcons } from './character-icons.tsx';
import { CharacterMarks } from './character-marks.tsx';
import { CharacterPortrait } from './character-portrait.tsx';
import { LevelCell } from './level-cell.tsx';
import { CharacterPanel } from './character-panel/character-panel.tsx';

const formatLastLogin = (lastLogin: string) =>
  new Date(lastLogin).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const timeSince = (lastLogin: string) => {
  const since = compactTimeSince(new Date(lastLogin), new Date());
  return since === 'now' ? 'Online now' : `${since} ago`;
};

interface ClassicLadderRowProps {
  position: number;
  entry: LadderEntry;
  /** False for a row to look at only, like the landing's example: it opens no panel. */
  expandable: boolean;
  /** While two characters are being picked to compare: whether this is one, and how to pick it. */
  selection: { selected: boolean; onToggle: () => void } | null;
}

export function ClassicLadderRow({
  position,
  entry,
  expandable,
  selection,
}: Readonly<ClassicLadderRowProps>) {
  const { character, standingChange, levelGain } = entry;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const classSlug = getClassSlug(character.characterClass);

  return (
    <>
      {/* Clicking anywhere on the row opens it; the chevron is its button for the keyboard. */}
      <tr
        className="classic-row"
        data-faction={character.faction === 'Horde' ? 'horde' : 'alliance'}
        data-class={classSlug}
        data-dead={character.isDead}
        data-selected={!!selection?.selected}
        style={{ '--class-color': CLASS_TEXT_COLORS[classSlug] } as CSSProperties}
        data-expandable={expandable}
        onClick={
          selection
            ? selection.onToggle
            : expandable
              ? () => setOpen((wasOpen) => !wasOpen)
              : undefined
        }
      >
        {/* Places moved under the place, as on the other games' ladders. */}
        <td className="classic-cell-position num">
          {position}
          {standingChange !== null && standingChange !== 0 && (
            <span
              className={`classic-gain${standingChange < 0 ? ' classic-gain--down' : ''}`}
              title="Places moved last 24h"
            >
              {standingChange > 0 ? `▲${standingChange}` : `▼${-standingChange}`}
            </span>
          )}
        </td>
        <td className="classic-cell-avatar">
          <CharacterPortrait character={character} />
        </td>
        <td className="classic-cell-character">
          <div className="classic-character">
            <div className="classic-character-who">
              <div className="classic-character-names">
                <span className="classic-character-name">{character.name}</span>
                <CharacterMarks isSelfFound={character.isSelfFound} isDead={character.isDead} />
                {character.alias && (
                  <span className="classic-character-alias">{character.alias}</span>
                )}
              </div>
              {character.guild && (
                <span className="classic-character-guild">&lt;{character.guild}&gt;</span>
              )}
              <span className="classic-character-tags">
                <span className="classic-tag">{character.region.toUpperCase()}</span>
                <span className="classic-tag">{character.realm}</span>
              </span>
            </div>
            <div className="classic-last-login">
              <span>{timeSince(character.lastLogin)}</span>
              <time dateTime={character.lastLogin}>{formatLastLogin(character.lastLogin)}</time>
            </div>
          </div>
        </td>
        <td className="classic-cell-class">
          <CharacterIcons character={character} />
        </td>
        <LevelCell
          level={character.level}
          experience={character.experience}
          levelGain={levelGain}
        />
        <td className="classic-cell-chevron">
          {selection ? (
            <button
              type="button"
              aria-label={`Compare ${character.name}`}
              aria-pressed={selection.selected}
            >
              {selection.selected ? (
                <CheckSquare aria-hidden={true} />
              ) : (
                <Square aria-hidden={true} />
              )}
            </button>
          ) : (
            expandable && (
              <button
                type="button"
                aria-label={`Details of ${character.name}`}
                aria-expanded={open}
                aria-controls={panelId}
              >
                <ChevronDown aria-hidden={true} />
              </button>
            )
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={6} className="classic-cell-panel">
            {/* What a phone has no columns for. */}
            <div className="classic-panel-identity">
              <CharacterPortrait character={character} />
              <CharacterIcons character={character} />
            </div>
            <CharacterPanel id={panelId} entry={entry} />
          </td>
        </tr>
      )}
    </>
  );
}
