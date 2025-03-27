import { useMutation } from '@tanstack/react-query';
import { login } from '../fetches';

export const useLoginMutation = (onSuccess?: () => any) => {
  return useMutation({
    mutationFn: login,
    onSuccess: onSuccess,
  });
};
