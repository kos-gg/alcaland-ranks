import { useState } from 'react';
import { Activity, ChevronDown } from 'lucide-react';
import { WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';
import './ladder-row-expanded.css';
import { BestRuns } from './best-runs.tsx';
import { RecentRuns } from './recent-runs.tsx';
import { RankingsTable } from './rankings-table.tsx';

interface LadderRowExpandedProps {
  character: WowProfile;
  cachedCharacter: WowProfile | undefined;
  season: Season | null;
  /** Takes the visitor to the character's run in this dungeon. */
  onShowRun: (shortName: string) => void;
}

export function LadderRowExpanded({
  character,
  cachedCharacter,
  season,
  onShowRun,
}: Readonly<LadderRowExpandedProps>) {
  const [isRecentOpen, setIsRecentOpen] = useState(false);
  const isRanked = !!character.score;

  return (
    <div className="ladder-row-expanded">
      {/* Where they stand among everyone, and the way to their latest runs. */}
      <div className="expanded-top">
        {isRanked && character.quantile != null && (
          <p className="quantile">
            Top{' '}
            <span className="quantile-value num">
              {/* 1.2%, not 1.20%; small ones keep their two decimals, as 0.05%. */}
              {Number(character.quantile.toFixed(2))}%
            </span>{' '}
            of all players this season
          </p>
        )}
        <button
          type="button"
          className="recent-runs-toggle"
          aria-expanded={isRecentOpen}
          onClick={() => setIsRecentOpen((wasOpen) => !wasOpen)}
        >
          <Activity className="recent-runs-toggle-icon" aria-hidden={true} />
          Recent runs
          <ChevronDown className="recent-runs-toggle-chevron" aria-hidden={true} />
        </button>
      </div>

      {isRecentOpen && (
        <RecentRuns
          recentRuns={character.mythicPlusRecentRuns ?? []}
          bestRuns={character.mythicPlusBestRuns}
          characterClass={character.class}
        />
      )}

      {/* Standings on the left, the runs that earned them on the right. */}
      <div className="expanded-body">
        {isRanked && <RankingsTable character={character} cachedProfile={cachedCharacter} />}
        {season && (
          <BestRuns season={season} bestRuns={character.mythicPlusBestRuns} onShowRun={onShowRun} />
        )}
      </div>
    </div>
  );
}
