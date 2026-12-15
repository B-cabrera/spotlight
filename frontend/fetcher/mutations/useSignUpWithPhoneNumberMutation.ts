import { useMutation } from '@tanstack/react-query';
import { signUpWithPhoneNumber } from '../fetches';

export const useSignUpWithPhoneNumberMutation = () =>
  useMutation({ mutationFn: signUpWithPhoneNumber });
