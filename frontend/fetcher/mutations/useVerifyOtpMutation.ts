import { useMutation } from '@tanstack/react-query';
import { verifyOtp } from '../fetches';

export const useVerifyOtpMutation = (onSuccess: () => void) =>
  useMutation({
    mutationFn: verifyOtp,
    onSuccess,
  });
