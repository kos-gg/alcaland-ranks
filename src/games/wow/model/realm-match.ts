const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .toLowerCase();

export const matchRealms = <T extends { label: string }>(realms: T[], query: string): T[] => {
  const q = fold(query);
  if (!q) return realms;

  const prefix: T[] = [];
  const contains: T[] = [];
  for (const realm of realms) {
    const label = fold(realm.label);
    if (label.startsWith(q)) prefix.push(realm);
    else if (label.includes(q)) contains.push(realm);
  }
  return [...prefix, ...contains];
};

export const restOf = (label: string, typed: string): string | null => {
  const q = fold(typed);
  for (let end = 0; end <= label.length; end++) {
    if (fold(label.slice(0, end)) !== q) continue;
    const rest = label.slice(end);
    return /[\p{L}\p{N}]$/u.test(typed) ? rest : rest.replace(/^[^\p{L}\p{N}]+/u, '');
  }
  return null;
};
