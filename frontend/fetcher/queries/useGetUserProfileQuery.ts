import { useQuery } from '@tanstack/react-query';
import { getUserProfile } from '../fetches';
import { queryKeys } from '../queryKeys';

export const useGetUserProfileQuery = () =>
  useQuery({
    queryKey: queryKeys.me.profile,
    queryFn: getUserProfile,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
