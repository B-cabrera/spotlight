import { useMutation } from '@tanstack/react-query';
import { signUpWithPhoneNumber } from '../fetches';

export const useSignUpWithPhoneNumberMutation = (onSuccess?: () => void) => {
  return useMutation({
    mutationFn: signUpWithPhoneNumber,
    onSuccess: onSuccess,
  });
};
