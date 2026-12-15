import { useMutation, useQueryClient } from '@tanstack/react-query';
import { completeProfile } from '../fetches';
import { queryKeys } from '../queryKeys';

export const useCompleteProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me.all }),
  });
};
