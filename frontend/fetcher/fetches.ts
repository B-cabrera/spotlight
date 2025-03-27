import { fetcher } from './fetcher';
import { LoginRequest, SignUpRequest, VerifyOTPRequest } from '../../validation/auth.schema';
import { CompleteProfileRequest, ConfirmUploadRequest } from '../../validation/user.schema';
import { retrieveInfo } from './storageService';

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

export const completeProfile = async ({
  username,
  genrePreferences,
  bio,
  city,
}: CompleteProfileRequest) =>
  fetcher<CompleteProfileRequest, { signedUrl: string; token: string; path: string }>(
    `/user/${await retrieveInfo('userId')}`,
    {
      method: 'PUT',
    },
    { username, genrePreferences, bio, city }
  );

export const confirmPfpUpload = async ({ fileKey }: ConfirmUploadRequest) =>
  fetcher<ConfirmUploadRequest, { signedUrl: string; token: string; path: string }>(
    `/user/${await retrieveInfo('userId')}/confirm`,
    {
      method: 'POST',
    },
    { fileKey }
  );

export const login = async (phoneNumber: string) =>
  fetcher<LoginRequest, {}>(
    '/auth/login',
    {
      method: 'POST',
    },
    { phoneNumber }
  );
