import { useMutation } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';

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
  const typedResult = JSON.parse(result.body) as { Key: string };

  return typedResult;
};
