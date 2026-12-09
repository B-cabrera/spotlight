import { useMutation } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
import { ApiError } from '../ApiError';

export const useUploadProfilePictureMutation = (onSuccess: (data: { Key: string }) => void) =>
  useMutation({
    mutationFn: uploadProfilePicture,
    onSuccess,
    retry: false, // not retrying since we need immediate feedback on pfp upload failure
  });

const uploadProfilePicture = async ({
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
