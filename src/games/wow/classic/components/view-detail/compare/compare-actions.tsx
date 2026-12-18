import { Columns2, X } from 'lucide-react';
import { Comparison } from '@/games/wow/classic/hooks/useComparison.ts';
import './compare-actions.css';

/**
 * At the head of the ladder: start picking two characters, then compare them. While picking,
 * it says how many are picked, and Compare waits, greyed out, for the second.
 */
export function CompareActions({ comparison }: Readonly<{ comparison: Comparison }>) {
  const { isPicking, pickedCount, pair, start, stop, open } = comparison;

  if (!isPicking) {
    return (
      <div className="compare-actions">
        <button type="button" className="compare-btn compare-btn--start" onClick={start}>
          <Columns2 aria-hidden={true} />
          Compare two
        </button>
      </div>
    );
  }

  return (
    <div className="compare-actions compare-actions--picking">
      <span className="compare-hint" role="status">
        {pickedCount === 0 ? 'Pick two characters' : `${pickedCount} of 2 picked`}
      </span>
      <button type="button" className="compare-btn compare-btn--go" disabled={!pair} onClick={open}>
        Compare
      </button>
      <button type="button" className="compare-btn" onClick={stop}>
        <X aria-hidden={true} />
        Cancel
      </button>
    </div>
  );
}
