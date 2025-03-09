import { useMutation } from '@tanstack/react-query';
import { verifyOtp } from '../fetches';

export const useVerifyOtpMutation = (onSuccess: (data: { id: string }) => void) =>
  useMutation({
    mutationFn: verifyOtp,
    onSuccess,
  });
