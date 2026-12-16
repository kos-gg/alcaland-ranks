import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { ColumnSort } from '@/games/wow/column-sort.ts';
import './sort-header.css';

interface SortHeaderProps<K extends string> {
  label: string;
  /** What it says where there is no room for the label, on a phone. */
  shortLabel?: string;
  sortKey: K;
  sort: ColumnSort<K>;
  onSort: (key: K) => void;
  className: string;
}

/** A column header that sorts the ladder by its column: ↕ says it can, ↓ or ↑ that it does. */
export function SortHeader<K extends string>({
  label,
  shortLabel,
  sortKey,
  sort,
  onSort,
  className,
}: Readonly<SortHeaderProps<K>>) {
  const active = sort.key === sortKey;
  const Arrow = !active ? ArrowUpDown : sort.direction === 'desc' ? ArrowDown : ArrowUp;

  return (
    <button
      type="button"
      className={`eyebrow ladder-sort-header ${className}`}
      data-active={active}
      onClick={() => onSort(sortKey)}
    >
      <Arrow className="ladder-sort-arrow" aria-hidden={true} />
      {shortLabel ? (
        <>
          <span className="ladder-sort-label">{label}</span>
          <span className="ladder-sort-label-short" aria-hidden={true}>
            {shortLabel}
          </span>
        </>
      ) : (
        label
      )}
      {/* The ladder is a list, not a table, so aria-sort is not available. */}
      {active && (
        <span className="sr-only">
          , sorted {sort.direction === 'desc' ? 'descending' : 'ascending'}
        </span>
      )}
    </button>
  );
}
