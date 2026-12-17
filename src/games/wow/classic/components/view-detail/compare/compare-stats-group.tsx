import { ComparedStat } from '@/games/wow/classic/model/compare.ts';
import './compare-stats-group.css';

interface CompareStatsGroupProps {
  group: ComparedStat[];
  /** Who each side is, over its column; left out where the characters themselves stand beside. */
  names?: [string, string];
}

const resultClass = (winner: 0 | 1 | null, side: 0 | 1) => {
  if (winner === null) return undefined;
  return winner === side ? 'compare-more' : 'compare-less';
};

/** A group of stats, each between the two characters' values, the better in green. */
export function CompareStatsGroup({ group, names }: Readonly<CompareStatsGroupProps>) {
  return (
    <table className="compare-stats-group">
      {names && (
        <thead>
          <tr>
            <th scope="col">{names[0]}</th>
            <td />
            <th scope="col">{names[1]}</th>
          </tr>
        </thead>
      )}
      <tbody>
        {group.map(({ label, values, winner }) => (
          <tr key={label}>
            <td className={resultClass(winner, 0)}>{values[0]}</td>
            <th scope="row">{label}</th>
            <td className={resultClass(winner, 1)}>{values[1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
