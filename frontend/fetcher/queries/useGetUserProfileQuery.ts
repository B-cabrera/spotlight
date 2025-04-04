import { useQuery } from '@tanstack/react-query';
import { getUserProfile } from '../fetches';

export const useGetUserProfileQuery = () =>
  useQuery({
    queryKey: ['userProfile'],
    queryFn: getUserProfile,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
