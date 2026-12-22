import { useMutation, useQueryClient } from '@tanstack/react-query';
import { completeProfile } from '../fetches';
import { queryKeys } from '../queryKeys';

export const useCompleteProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeProfile,
    // reset, not invalidate: a cached profile without a username would reopen profile setup
    onSuccess: () => queryClient.resetQueries({ queryKey: queryKeys.me.all }),
  });
};
