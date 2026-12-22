export const filterOptions = (values: string[]): string[] =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b));
