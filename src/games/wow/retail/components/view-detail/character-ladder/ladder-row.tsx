import './ladder-row.css';
import { memo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';
import { EntityStatus } from '@/features/views/hooks/useSaveEntities.ts';
import { PendingStatus } from '@/features/views/components/shared/pending-status.tsx';
import { CharacterMenu } from './character-menu.tsx';
import { LadderRowExpanded } from './ladder-row-expanded.tsx';

import { formatPlacesMoved } from '@/features/views/model/places-moved.ts';
import { getScoreClass, getScoreTier } from '@/games/wow/retail/utils.ts';
import { ilvlGained, scoreGained } from '@/games/wow/retail/model/ladder.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getClassSlug } from '@/games/wow/class-colors.ts';

interface LadderRowProps {
  index: number;
  character: WowProfile;
  pendingStatus?: EntityStatus;
  cachedCharacters: WowProfile[];
  season: Season | null;
  /** Takes the visitor to this character's run in a dungeon. */
  onShowRun: (character: WowProfile, shortName: string) => void;
}

export const LadderRow = memo(function LadderRow({
  index,
  character,
  pendingStatus,
  cachedCharacters,
  season,
  onShowRun,
}: Readonly<LadderRowProps>) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isSyncing = character.score === null;
  const hasHistoricalData = cachedCharacters.length > 0;
  const cachedIndex = cachedCharacters.findIndex((c) => c.id === character.id);
  const positionChange = hasHistoricalData && cachedIndex !== -1 ? cachedIndex - index : null;

  const showPositionChange =
    !isSyncing && hasHistoricalData && positionChange !== null && positionChange !== 0;
  const cachedCharacter = cachedIndex !== -1 ? cachedCharacters[cachedIndex] : undefined;
  const ilvlGain = ilvlGained(character, cachedCharacter);
  const gained = scoreGained(character, cachedCharacter);

  return (
    <div className="ladder-row" data-tier={isSyncing ? undefined : getScoreTier(character.score!)}>
      <div className="ladder-row-inner">
        <button
          type="button"
          className="ladder-row-toggle"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          <div className="ladder-rank">
            {/* The movement under the place, so a glance down the column shows who climbed. */}
            <span className="ladder-place">
              <span className="rank-number num">{index + 1}</span>
              {showPositionChange && (
                <span
                  className={`ladder-position-change num ${positionChange > 0 ? 'improved' : 'declined'}`}
                >
                  <span aria-hidden={true}>{formatPlacesMoved(positionChange)}</span>
                  <span className="sr-only">
                    , moved {positionChange > 0 ? 'up' : 'down'} {Math.abs(positionChange)}
                  </span>
                </span>
              )}
            </span>
            {!isSyncing && (
              <img
                src={CLASS_IMAGES[getClassImageKey(character.class)]}
                alt={character.class}
                title={character.class}
                className={`class-icon ${getClassSlug(character.class)}`}
              />
            )}
          </div>

          <div className="ladder-character-info">
            <div className="ladder-character-name-row">
              <p className="ladder-character-name">
                {character.name.charAt(0).toUpperCase() + character.name.slice(1)}
              </p>
              {character.alias && (
                <span className="ladder-character-alias" title="Alias">
                  {character.alias}
                </span>
              )}
            </div>
            {!isSyncing && character.guild && (
              <p className="ladder-character-guild">&lt;{character.guild}&gt;</p>
            )}
            {!isSyncing && (
              <p className="ladder-character-realm">
                {character.realm} (
                {character.region === 'us' ? 'NA' : character.region.toUpperCase()})
              </p>
            )}
          </div>

          {/* A column of its own, so item levels line up and can be compared down the ladder. */}
          <div className="ladder-ilvl">
            {!isSyncing && (
              <span className="ladder-ilvl-value num" title="Equipped item level">
                <span className="sr-only">Item level </span>
                {Math.floor(character.equippedItemLevel)}
              </span>
            )}
            {ilvlGain > 0 && (
              <span className="score-improvement ladder-ilvl-gain num" title="Gained last 24h">
                +{ilvlGain}
              </span>
            )}
          </div>

          {isSyncing ? (
            <div className="ladder-syncing-indicator">
              <PendingStatus status={pendingStatus ?? 'syncing'} />
            </div>
          ) : (
            // The gain beside the score it adds to, in a slot of its own so the scores line up.
            <div className="ladder-score">
              <p className={`ladder-score-value num ${getScoreClass(character.score!)}`}>
                {character.score!.toLocaleString()}
              </p>
              {gained > 0 && (
                <span className="score-improvement ladder-score-gain num" title="Gained last 24h">
                  +{gained}
                </span>
              )}
            </div>
          )}
        </button>

        <div className="ladder-row-actions">
          {!isSyncing && <CharacterMenu character={character} />}
          {/* Says the row opens; the whole row is the button. */}
          <ChevronDown className="ladder-row-chevron" aria-hidden={true} />
        </div>
      </div>

      {isExpanded && character.mythicPlusRanks && (
        <LadderRowExpanded
          character={character}
          cachedCharacter={cachedCharacter}
          season={season}
          onShowRun={(shortName) => onShowRun(character, shortName)}
        />
      )}
    </div>
  );
});
