import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
import { ApiError } from '../ApiError';
import { queryKeys } from '../queryKeys';

export const useUploadProfilePictureMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadProfilePicture,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me.profile }),
  });
};

export const uploadProfilePicture = async ({
  signedUrl,
  fileURI,
}: {
  signedUrl: string;
  fileURI: string;
}) => {
  const fileType = fileURI.split('.').pop();

  const result = await FileSystem.uploadAsync(signedUrl, fileURI, {
    headers: {
      'Content-Type': `image/${fileType}`,
    },
    httpMethod: 'PUT',
  });

  if (result.status < 200 || result.status >= 300) {
    throw new ApiError(result.status, "Couldn't upload your picture. Please try again.");
  }

  const typedResult = JSON.parse(result.body) as { Key: string };

  return typedResult;
};
