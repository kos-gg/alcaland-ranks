import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { LadderSort } from '@/games/wow/classic/model/ladder.ts';
import './sort-column.css';

interface SortColumnProps {
  label: string;
  sortKey: LadderSort['key'];
  sort: LadderSort;
  onSort: (key: LadderSort['key']) => void;
  className?: string;
}

/** A column's header that sorts the ladder by it: ↕ says it can, ↓ or ↑ that it does. */
export function SortColumn({ label, sortKey, sort, onSort, className }: Readonly<SortColumnProps>) {
  const direction = sort.key === sortKey ? sort.direction : null;
  const Arrow = !direction ? ArrowUpDown : direction === 'desc' ? ArrowDown : ArrowUp;

  return (
    <th
      className={className}
      aria-sort={direction ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        className="eyebrow sort-column"
        data-active={direction !== null}
        aria-label={`Sort by ${label}`}
        onClick={() => onSort(sortKey)}
      >
        <Arrow className="sort-column-arrow" aria-hidden={true} />
        {label}
      </button>
    </th>
  );
}
