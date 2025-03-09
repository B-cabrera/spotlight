import { useMutation } from '@tanstack/react-query';
import { completeProfile } from '../fetches';

export const useCompleteProfileMutation = (
  onSuccess?: (data: { signedUrl: string; token: string; path: string }) => void
) => {
  return useMutation({
    mutationFn: completeProfile,
    onSuccess: onSuccess,
  });
};
