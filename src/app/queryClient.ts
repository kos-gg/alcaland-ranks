import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/ApiError.ts';

// A request the backend refused (4xx) gets the same answer when asked again.
const isWorthRetrying = (error: Error) => !(error instanceof ApiError && error.statusCode < 500);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: (failureCount, error) => failureCount < 1 && isWorthRetrying(error),
    },
  },
});
