import { useQuery } from '@tanstack/react-query';
import { getGenrePreferences } from '../fetches';
import { queryKeys } from '../queryKeys';

export const useGetGenrePreferencesQuery = () =>
  useQuery({
    queryKey: queryKeys.me.genrePreferences,
    queryFn: getGenrePreferences,
  });
