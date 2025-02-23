import { useMutation } from '@tanstack/react-query';
import { signUpWithPhoneNumber } from '../fetches';

export const useSignUpWithPhoneNumberMutation = (onSuccess?: () => any) => {
  return useMutation({
    mutationFn: signUpWithPhoneNumber,
    onSuccess: onSuccess,
  });
};
