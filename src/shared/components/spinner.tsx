import { useIsFetching } from '@tanstack/react-query';
import './loading-ring.css';
import './spinner.css';

/** Covers the page while it loads, except for queries with `meta.isBackground`: the page works without them. */
export function Spinner() {
  const isFetching = useIsFetching({
    predicate: (query) => query.state.status === 'pending' && !query.meta?.isBackground,
  });

  if (!isFetching) return null;

  return (
    <div className="spinner-overlay">
      <div className="loading-ring" />
    </div>
  );
}
