import { useQuery } from '@tanstack/react-query';
import { getGenres } from '../fetches';
import { useState } from 'react';
import { queryKeys } from '../queryKeys';

export const useGenresQuery = () => {
  const [enabled, setEnabled] = useState(false);
  return {
    query: useQuery({
      queryKey: queryKeys.genres,
      queryFn: getGenres,
      enabled,
    }),
    activate: () => setEnabled(true),
  };
};
