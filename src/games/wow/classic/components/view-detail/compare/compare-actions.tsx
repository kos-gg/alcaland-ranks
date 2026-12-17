import { Columns2, X } from 'lucide-react';
import { Comparison } from '@/games/wow/classic/hooks/useComparison.ts';
import './compare-actions.css';

/** At the head of the ladder: start picking two characters, then compare them. */
export function CompareActions({ comparison }: Readonly<{ comparison: Comparison }>) {
  const { isPicking, pair, start, stop, open } = comparison;

  if (!isPicking) {
    return (
      <div className="compare-actions">
        <button type="button" className="compare-btn" onClick={start}>
          <Columns2 aria-hidden={true} />
          Compare two
        </button>
      </div>
    );
  }

  return (
    <div className="compare-actions">
      {pair ? (
        <button type="button" className="compare-btn compare-btn--go" onClick={open}>
          Compare
        </button>
      ) : (
        <span className="compare-hint" role="status">
          Pick two characters
        </span>
      )}
      <button type="button" className="compare-btn" onClick={stop}>
        <X aria-hidden={true} />
        Cancel
      </button>
    </div>
  );
}
