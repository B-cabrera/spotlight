import { fetcher } from './fetcher';
import { SignUpRequest, VerifyOTPRequest } from '../../validation/auth.schema';

export const signUpWithPhoneNumber = async (phoneNumber: string) =>
  fetcher<SignUpRequest, {}>(
    '/auth/signup',
    {
      method: 'POST',
    },
    { phoneNumber }
  );

export const verifyOtp = async ({ phoneNumber, code }: VerifyOTPRequest) =>
  fetcher<VerifyOTPRequest, { id: string }>(
    '/auth/verify',
    {
      method: 'POST',
    },
    { phoneNumber, code }
  );

export const getGenres = async () =>
  fetcher<{}, { genres: string[] }>('/genres', {
    method: 'GET',
  });
