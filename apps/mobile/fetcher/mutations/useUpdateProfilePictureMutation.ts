import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getSignedPfpUploadUrl } from '../fetches';
import { queryKeys } from '../queryKeys';
import { uploadProfilePicture } from './useUploadProfilePictureMutation';

/** Uploads a new picture for the signed-in user, then refetches the profile. */
export const useUpdateProfilePictureMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (fileURI: string) => {
      const { signedUrl } = await getSignedPfpUploadUrl();
      return uploadProfilePicture({ signedUrl, fileURI });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me.profile }),
  });
};
