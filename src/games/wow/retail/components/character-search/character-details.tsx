import { CharacterProfile } from '@/games/wow/retail/api/character-api.ts';
import { useStaticData } from '@/games/wow/retail/hooks/useStaticData.ts';
import { getScoreClass, getScoreTier } from '@/games/wow/retail/utils.ts';
import { BestRuns } from '@/games/wow/retail/components/view-detail/character-ladder/best-runs.tsx';
import { Quantile } from '@/games/wow/retail/components/view-detail/character-ladder/quantile.tsx';
import { RankingsTable } from '@/games/wow/retail/components/view-detail/character-ladder/rankings-table.tsx';
import { RecentRuns } from '@/games/wow/retail/components/view-detail/character-ladder/recent-runs.tsx';
import '@/games/wow/retail/components/view-detail/character-ladder/ladder-row-expanded.css';
import './character-details.css';

interface CharacterDetailsProps {
  profile: CharacterProfile;
}

export const CharacterDetails = ({ profile }: Readonly<CharacterDetailsProps>) => {
  const { data: season } = useStaticData();
  const { score, mythicPlusBestRuns: bestRuns } = profile;
  const recentRuns = profile.mythicPlusRecentRuns ?? [];

  return (
    <div className="character-details" data-tier={score ? getScoreTier(score) : undefined}>
      <dl className="character-details-facts">
        <div>
          <dt>Class</dt>
          <dd>{[profile.spec, profile.class].filter(Boolean).join(' ')}</dd>
        </div>
        <div>
          <dt>Item level</dt>
          <dd className="num">{Math.floor(profile.equippedItemLevel)}</dd>
        </div>
        {!!score && (
          <div>
            <dt>Score</dt>
            <dd className={`num ${getScoreClass(score)}`}>{score.toLocaleString()}</dd>
          </div>
        )}
      </dl>

      {score ? (
        <>
          {profile.quantile !== null && <Quantile quantile={profile.quantile} />}
          <RankingsTable character={profile} cachedProfile={undefined} />
        </>
      ) : (
        <p className="character-details-unranked">No Mythic+ score this season</p>
      )}

      {season && bestRuns.length > 0 && <BestRuns season={season} bestRuns={bestRuns} />}

      {recentRuns.length > 0 && (
        <section>
          <h4 className="expanded-section-title">Recent runs</h4>
          <RecentRuns recentRuns={recentRuns} bestRuns={bestRuns} characterClass={profile.class} />
        </section>
      )}
    </div>
  );
};
