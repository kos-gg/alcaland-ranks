import { QueryKey, useQuery } from '@tanstack/react-query';
import { isSearchable } from '@/games/wow/model/character-sync.ts';
import { useDebounced } from './useDebounced.ts';

const TYPING_PAUSE_MS = 300;

interface MatchesSource<Character> {
  toKey: (text: string) => QueryKey;
  search: (text: string, signal: AbortSignal) => Promise<Character[]>;
}

export const useCharacterMatches = <Character>(
  typedText: string,
  { toKey, search }: MatchesSource<Character>,
) => {
  const text = typedText.toLowerCase();
  const settledText = useDebounced(text, TYPING_PAUSE_MS);

  const { data, isPending, isError } = useQuery({
    queryKey: toKey(settledText),
    queryFn: ({ signal }) => search(settledText, signal),
    enabled: isSearchable(settledText),
    networkMode: 'always',
    meta: { isBackground: true },
  });

  const isSearching = text !== settledText || isPending;

  return {
    matches: isSearching ? [] : (data ?? []),
    isSearching,
    hasFailed: !isSearching && isError,
  };
};
