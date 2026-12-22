/** Places climbed as ▲n, places lost as ▼n, as every game's ladder marks them. */
export const formatPlacesMoved = (change: number): string => {
  const formatted = Math.round(Math.abs(change)).toLocaleString();
  return change > 0 ? `▲${formatted}` : `▼${formatted}`;
};

/**
 * Places climbed (positive) or lost by each one in both ladders, given best first. Only those
 * count: who joins or leaves the ladder overtakes nobody.
 */
export const placesMoved = <K>(before: K[], now: K[]): Map<K, number> => {
  const wasThere = new Set(before);
  const isHere = new Set(now);
  const placeBefore = new Map(before.filter((k) => isHere.has(k)).map((k, i) => [k, i]));
  return new Map(
    now.filter((k) => wasThere.has(k)).map((k, place) => [k, placeBefore.get(k)! - place]),
  );
};
