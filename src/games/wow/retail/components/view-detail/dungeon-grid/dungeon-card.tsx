import './dungeon-card.css';
import { useEffect, useRef } from 'react';
import {
  MythicPlusBestRun,
  MythicPlusRun,
  WowProfile,
  Season,
} from '@/games/wow/retail/api/wow-types.ts';
import { useEntityPage } from '@/features/views/hooks/useEntityPage.ts';
import { CharacterRun } from './character-run.tsx';
import { Pager } from '@/features/views/components/shared/pager.tsx';

/** A character's run that a visitor asked to see, from the character's best runs. */
export interface ShownRun {
  characterId: number;
  shortName: string;
  /** Until the card has turned to the run's page and scrolled to it. */
  pending: boolean;
}

export interface CharacterDungeonScore {
  character: WowProfile;
  bestRun: MythicPlusBestRun | undefined;
  /** Place in the dungeon among the whole group; none without a run. */
  rank?: number;
}

interface DungeonCardProps {
  dungeon: Season['dungeons'][number];
  characterScores: CharacterDungeonScore[];
  winningRun: MythicPlusRun | undefined;
  cachedProfiles: WowProfile[];
  /** The run asked for, when it is in this dungeon. */
  shownRun: ShownRun | null;
  onRunShown: () => void;
  /** Off where the runs are only to look at: none opens its group. */
  expandable?: boolean;
}

export function DungeonCard({
  dungeon,
  characterScores,
  winningRun,
  cachedProfiles,
  shownRun,
  onRunShown,
  expandable = true,
}: Readonly<DungeonCardProps>) {
  const { pageItems, pagination, goToItem } = useEntityPage(characterScores);
  const cardRef = useRef<HTMLDivElement>(null);
  const shownCharacter = characterScores.find(
    ({ character }) => character.id === shownRun?.characterId,
  )?.character;

  // Once per request: a card mounted again later, by a new class filter, stays where it is.
  useEffect(() => {
    if (!shownRun?.pending) return;
    const index = characterScores.findIndex(
      ({ character }) => character.id === shownRun.characterId,
    );
    if (index !== -1) goToItem(index);
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    onRunShown();
  }, [shownRun, characterScores, goToItem, onRunShown]);

  return (
    <div
      ref={cardRef}
      className={`dungeon-card${shownCharacter ? ' dungeon-card--shown' : ''}`}
      id={`dungeon-card-${dungeon.shortName.toLowerCase()}`}
    >
      <div className="dungeon-header">
        <div className="dungeon-header-thumb">
          <img src={dungeon.icon} alt="" aria-hidden={true} className="dungeon-header-thumb-img" />
        </div>
        <h3 className="dungeon-title">{dungeon.name}</h3>
        <span className="dungeon-header-thumb-name">{dungeon.shortName}</span>
      </div>
      <div className="dungeon-cols">
        <span>#</span>
        <span>Character</span>
        <span>Score</span>
        <span>Key</span>
        <span>Time</span>
      </div>
      <div className="dungeon-content">
        {pageItems.map(({ character, bestRun, rank }) => {
          const run = bestRun?.run;
          const isHighest =
            !!winningRun &&
            run?.score === winningRun.score &&
            run?.clearTimeMs === winningRun.clearTimeMs;

          return (
            <CharacterRun
              key={character.id}
              character={character}
              bestRun={bestRun}
              rank={rank}
              isHighest={isHighest}
              isShown={character.id === shownCharacter?.id}
              cachedProfiles={cachedProfiles}
              expandable={expandable}
            />
          );
        })}
      </div>
      <Pager label={`${dungeon.name} pages`} pagination={pagination} />
    </div>
  );
}
