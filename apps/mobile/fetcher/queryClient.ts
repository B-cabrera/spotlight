import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './ApiError';

// 0 = network failure; the rest are temporary server-side problems
const isTransient = (error: unknown) =>
  error instanceof ApiError && (error.status === 0 || error.status === 429 || error.status >= 500);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: (failureCount, error) => failureCount < 2 && isTransient(error) },
    mutations: { retry: false },
  },
});
