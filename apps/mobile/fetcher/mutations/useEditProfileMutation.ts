import { useMutation, useQueryClient } from '@tanstack/react-query';
import { editUserProfile } from '../fetches';
import { queryKeys } from '../queryKeys';
import { UserProfileResponse } from '../../../../validation/user.schema';

export const useEditProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editUserProfile,
    onMutate: async (changes) => {
      // a refetch landing after this would overwrite the optimistic profile
      await queryClient.cancelQueries({ queryKey: queryKeys.me.profile });

      const previous = queryClient.getQueryData<UserProfileResponse>(queryKeys.me.profile);
      queryClient.setQueryData<UserProfileResponse>(
        queryKeys.me.profile,
        (old) =>
          old && {
            ...old,
            username: changes.username ?? old.username,
            userBio: changes.bio ?? old.userBio,
          },
      );

      return { previous };
    },
    onError: (_error, _changes, context) => {
      queryClient.setQueryData(queryKeys.me.profile, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.me.all }),
  });
};
