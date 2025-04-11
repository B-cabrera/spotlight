import { useQuery } from '@tanstack/react-query';
import { getGenrePreferences } from '../fetches';

export const useGetGenrePreferencesQuery = () =>
  useQuery({
    queryKey: ['genrePreferences'],
    queryFn: getGenrePreferences,
  });
