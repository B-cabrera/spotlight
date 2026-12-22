import { useQuery } from '@tanstack/react-query';
import { getGenres } from '../fetches';
import { queryKeys } from '../queryKeys';

export const useGenresQuery = () =>
  useQuery({
    queryKey: queryKeys.genres,
    queryFn: getGenres,
  });
