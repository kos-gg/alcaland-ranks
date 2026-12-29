const WAIT_SECONDS = 15 * 60;

export const secondsUntilAnotherLink = (requestedAt: number, now: number): number =>
  Math.max(0, WAIT_SECONDS - Math.floor((now - requestedAt) / 1000));

export const anotherLinkText = (secondsLeft: number): string => {
  if (secondsLeft === 0) return 'Get another link';
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  return `Get another link in ${minutes}:${seconds}`;
};
