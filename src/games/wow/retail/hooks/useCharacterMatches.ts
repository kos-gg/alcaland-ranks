import { useQuery } from '@tanstack/react-query';
import { characterKeys, searchCharacters } from '@/games/wow/retail/api/character-api.ts';
import { isSearchable } from '@/games/wow/retail/model/character-search.ts';
import { useDebounced } from './useDebounced.ts';

const TYPING_PAUSE_MS = 300;

export const useCharacterMatches = (typedName: string) => {
  const name = typedName.toLowerCase();
  const settledName = useDebounced(name, TYPING_PAUSE_MS);

  const { data, isPending, isError } = useQuery({
    queryKey: characterKeys.search(settledName),
    queryFn: ({ signal }) => searchCharacters(settledName, signal),
    enabled: isSearchable(settledName),
    networkMode: 'always',
    meta: { isBackground: true },
  });

  const isSearching = name !== settledName || isPending;

  return {
    matches: isSearching ? [] : (data ?? []),
    isSearching,
    hasFailed: !isSearching && isError,
  };
};
