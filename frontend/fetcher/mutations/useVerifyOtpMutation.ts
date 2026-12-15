import { useMutation } from '@tanstack/react-query';
import { verifyOtp } from '../fetches';

export const useVerifyOtpMutation = () => useMutation({ mutationFn: verifyOtp });
