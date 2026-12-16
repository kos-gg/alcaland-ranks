import { WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';
import './ladder-row-expanded.css';
import { BestRuns } from './best-runs.tsx';
import { RecentRuns } from './recent-runs.tsx';
import { RankingsTable } from './rankings-table.tsx';
import { SpecRankingsTable } from './spec-rankings-table.tsx';

interface LadderRowExpandedProps {
  character: WowProfile;
  cachedCharacter: WowProfile | undefined;
  season: Season | null;
}

const showRun = (shortName: string) =>
  document
    .getElementById(`dungeon-card-${shortName.toLowerCase()}`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });

export function LadderRowExpanded({
  character,
  cachedCharacter,
  season,
}: Readonly<LadderRowExpandedProps>) {
  const isRanked = !!character.score;

  return (
    <div className="ladder-row-expanded">
      {isRanked && character.quantile != null && (
        <div className="quantile-banner">
          <span className="quantile-label">Top</span>
          <span className="quantile-value">{character.quantile.toFixed(2)}%</span>
          <span className="quantile-label">of all players</span>
        </div>
      )}

      {/* Standings on the left, the runs that earned them on the right. */}
      <div className="expanded-body">
        {isRanked && (
          <div className="expanded-rankings">
            <RankingsTable character={character} cachedProfile={cachedCharacter} />
            <SpecRankingsTable character={character} cachedProfile={cachedCharacter} />
          </div>
        )}
        {season && (
          <BestRuns season={season} bestRuns={character.mythicPlusBestRuns} onShowRun={showRun} />
        )}
      </div>

      <RecentRuns
        recentRuns={character.mythicPlusRecentRuns ?? []}
        bestRuns={character.mythicPlusBestRuns}
        characterClass={character.class}
      />
    </div>
  );
}
