import { useId } from 'react';
import { ArrowDown } from 'lucide-react';
import { MythicPlusBestRun, Season } from '@/games/wow/retail/api/wow-types.ts';
import { KEYSTONE_DISPLAY } from '@/games/wow/retail/constants/keystone.ts';
import './best-runs.css';

interface BestRunsProps {
  season: Season;
  bestRuns: MythicPlusBestRun[];
  /** Takes the visitor to the run in its dungeon's card, where there is one. */
  onShowRun?: (shortName: string) => void;
}

/** The character's best key in each dungeon of the season; each one leads to its dungeon. */
export function BestRuns({ season, bestRuns, onShowRun }: Readonly<BestRunsProps>) {
  // Several characters can be open at once.
  const titleId = useId();

  return (
    <section className="best-runs" aria-labelledby={titleId}>
      <h4 id={titleId} className="expanded-section-title">
        Best runs
      </h4>
      <ul className="best-runs-list">
        {season.dungeons.map((dungeon) => {
          const run = bestRuns.find((br) => br.run.shortName === dungeon.shortName)?.run;
          const keystone = run && (KEYSTONE_DISPLAY[run.upgrades] ?? KEYSTONE_DISPLAY[0]);
          const content = (
            <>
              <img src={dungeon.icon} alt="" aria-hidden={true} className="best-run-icon" />
              <span className="best-run-name">{dungeon.name}</span>
              {run && keystone ? (
                <span className={`best-run-key num ${keystone.className}`}>
                  {keystone.prefix}
                  {run.keyLevel}
                </span>
              ) : (
                <span className="best-run-none">No run</span>
              )}
            </>
          );
          return (
            <li key={dungeon.dungeonId}>
              {run && onShowRun ? (
                <button
                  type="button"
                  className="best-run"
                  onClick={() => onShowRun(dungeon.shortName)}
                >
                  {content}
                  <ArrowDown className="best-run-arrow" aria-hidden={true} />
                  <span className="sr-only">, show in the dungeons</span>
                  <span className="best-run-tip" aria-hidden={true}>
                    Show in dungeons
                  </span>
                </button>
              ) : (
                <span className={`best-run${run ? '' : ' best-run--none'}`}>{content}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
