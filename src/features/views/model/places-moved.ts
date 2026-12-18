/** Places climbed as ▲n, places lost as ▼n, as every game's ladder marks them. */
export const formatPlacesMoved = (change: number): string => {
  const formatted = Math.round(Math.abs(change)).toLocaleString();
  return change > 0 ? `▲${formatted}` : `▼${formatted}`;
};
