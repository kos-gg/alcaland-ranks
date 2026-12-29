import { useQuery } from '@tanstack/react-query';
import { accountKey, fetchAccount } from './accountApi.ts';

export const useAccount = (username: string) => {
  const { data, isError } = useQuery({
    queryKey: accountKey(username),
    queryFn: () => fetchAccount(username),
  });

  return { account: data, hasFailed: isError };
};
