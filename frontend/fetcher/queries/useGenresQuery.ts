import { useQuery } from '@tanstack/react-query';
import { getGenres } from '../fetches';
import { useState } from 'react';

export const useGenresQuery = () => {
  const [enabled, setEnabled] = useState(false);
  return {
    query: useQuery({
      queryKey: ['genres'],
      queryFn: getGenres,
      enabled,
    }),
    activate: () => setEnabled(true),
  };
};
