/** What a ladder's filter offers: only what its characters have, so there is no list to keep up. */
export const filterOptions = (values: string[]): string[] =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b));
