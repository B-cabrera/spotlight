import { useMutation, useQueryClient } from '@tanstack/react-query';
import { editUserProfile } from '../fetches';
import { queryKeys } from '../queryKeys';

export const useEditProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editUserProfile,
    // returning the refetch keeps the mutation pending until the profile shows the edit
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me.all }),
  });
};
