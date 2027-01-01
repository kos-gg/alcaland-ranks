import { useId } from 'react';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { CLASS_TEXT_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { SPEC_IMAGES, getSpecImageKey, getSpecName } from '@/games/wow/retail/spec-images.ts';
import { RankingRow } from './ranking-row.tsx';
import './rankings-table.css';

const REGION_NAMES: Record<string, string> = {
  eu: 'Europe',
  us: 'Americas',
  kr: 'Korea',
  tw: 'Taiwan',
};

interface RankingsTableProps {
  character: Pick<WowProfile, 'class' | 'region' | 'realm' | 'score' | 'mythicPlusRanks'>;
  cachedProfile: WowProfile | undefined;
}

/**
 * Where the character stands, overall, in their class and in each spec they play: one table,
 * so world, region and realm line up down every row.
 */
export function RankingsTable({ character, cachedProfile }: Readonly<RankingsTableProps>) {
  const titleId = useId();
  const specs = character.mythicPlusRanks.specs.filter((s) => s.score > 0);
  const classColor = CLASS_TEXT_COLORS[getClassSlug(character.class)];

  return (
    <section className="rankings-section" aria-labelledby={titleId}>
      <h4 id={titleId} className="expanded-section-title">
        Rankings
      </h4>
      <div className="table-scroll">
        <table className="rankings-table">
          <thead>
            <tr>
              <th scope="col" className="rankings-th rankings-th--label">
                <span className="sr-only">Ranking</span>
              </th>
              <th scope="col" className="rankings-th">
                Score
              </th>
              <th scope="col" className="rankings-th">
                World
              </th>
              <th scope="col" className="rankings-th">
                {REGION_NAMES[character.region] ?? character.region.toUpperCase()}
              </th>
              <th scope="col" className="rankings-th">
                {character.realm}
              </th>
            </tr>
          </thead>
          <tbody>
            <RankingRow
              label="Overall"
              score={character.score}
              ranks={character.mythicPlusRanks.overall}
              before={cachedProfile?.mythicPlusRanks.overall}
            />
            <RankingRow
              label={character.class}
              color={classColor}
              icon={CLASS_IMAGES[getClassImageKey(character.class)]}
              ranks={character.mythicPlusRanks.class}
              before={cachedProfile?.mythicPlusRanks.class}
            />
          </tbody>
          {specs.length > 0 && (
            <tbody>
              <tr>
                <th scope="rowgroup" colSpan={5} className="rankings-group">
                  By spec
                </th>
              </tr>
              {specs.map((spec) => (
                <RankingRow
                  key={spec.name}
                  label={getSpecName(character.class, spec.name)}
                  icon={SPEC_IMAGES[getSpecImageKey(character.class, spec.name)]}
                  score={spec.score}
                  ranks={spec}
                  before={cachedProfile?.mythicPlusRanks.specs.find((s) => s.name === spec.name)}
                />
              ))}
            </tbody>
          )}
        </table>
      </div>
    </section>
  );
}
