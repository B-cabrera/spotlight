import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getSignedPfpUploadUrl } from '../fetches';
import { queryKeys } from '../queryKeys';
import { UserProfileResponse } from '../../../../validation/user.schema';
import { uploadProfilePicture } from './useUploadProfilePictureMutation';

/** Uploads a new picture for the signed-in user, showing the local file until the upload finishes. */
export const useUpdateProfilePictureMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (fileURI: string) => {
      const { signedUrl } = await getSignedPfpUploadUrl();
      return uploadProfilePicture({ signedUrl, fileURI });
    },
    onMutate: async (fileURI) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.me.profile });

      const previous = queryClient.getQueryData<UserProfileResponse>(queryKeys.me.profile);
      queryClient.setQueryData<UserProfileResponse>(
        queryKeys.me.profile,
        (old) => old && { ...old, pfpLink: fileURI },
      );

      return { previous };
    },
    onError: (_error, _fileURI, context) => {
      queryClient.setQueryData(queryKeys.me.profile, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.me.profile }),
  });
};
