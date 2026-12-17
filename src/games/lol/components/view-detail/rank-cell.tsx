import { League } from '@/games/lol/api/lol-types.ts';
import { TIER_IMAGES } from '@/games/lol/assets/tier-images.ts';
import { formatTier, nextStep } from '@/games/lol/model/ranked.ts';
import '@/games/lol/components/shared/tier-colors.css';
import './rank-cell.css';

/** A player's rank: their tier's emblem, the tier in its colour, their LP and how far they are
 *  into the division. */
export function RankCell({ league }: Readonly<{ league: League | null }>) {
  if (!league) {
    return (
      <td className="lol-cell-rank">
        <span className="lol-unranked">Unranked</span>
      </td>
    );
  }

  const step = nextStep(league);
  return (
    <td className="lol-cell-rank">
      <div className="lol-rank" data-tier={league.tier.toLowerCase()}>
        <img className="lol-rank-emblem" src={TIER_IMAGES[league.tier]} alt="" aria-hidden={true} />
        <div className="lol-rank-text">
          <span className="lol-rank-line">
            <span className="lol-rank-tier">{formatTier(league)}</span>
            <span className="lol-rank-lp num">{league.leaguePoints} LP</span>
          </span>
          {step && (
            <span
              className="lol-lp-bar"
              role="img"
              aria-label={`${step.lpToGo} LP to ${step.name}`}
              title={`${step.lpToGo} LP to ${step.name}`}
            >
              <span
                className="lol-lp-fill"
                style={{ width: `${Math.min(league.leaguePoints, 100)}%` }}
              />
            </span>
          )}
        </div>
      </div>
    </td>
  );
}
