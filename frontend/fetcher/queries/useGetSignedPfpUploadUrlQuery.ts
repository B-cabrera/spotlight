import { useQuery } from '@tanstack/react-query';
import { getSignedPfpUploadUrl } from '../fetches';

export const useGetSignedPfpUploadUrlQuery = () => {
  return useQuery({
    queryKey: ['signedPfpUpload'],
    queryFn: getSignedPfpUploadUrl,
    enabled: false,
  });
};
