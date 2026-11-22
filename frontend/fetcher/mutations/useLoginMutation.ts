import { useMutation } from '@tanstack/react-query';
import { login } from '../fetches';

export const useLoginMutation = (onSuccess?: () => void) => {
  return useMutation({
    mutationFn: login,
    onSuccess: onSuccess,
  });
};
