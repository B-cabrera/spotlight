import { fetcher } from './fetcher';
import {
  LoginRequest,
  SessionResponse,
  SignUpRequest,
  VerifyOTPRequest,
} from '../../../validation/auth.schema';
import {
  CompleteProfileRequest,
  EditProfileRequest,
  UserProfileResponse,
} from '../../../validation/user.schema';
import { saveTokens } from './tokenService';

type EMPTY = Record<string, never>;

export const signUpWithPhoneNumber = async (phoneNumber: string) =>
  fetcher<SignUpRequest, EMPTY>(
    '/auth/signup',
    {
      method: 'POST',
      authenticated: false,
    },
    { phoneNumber },
  );

/** Verifies the code and stores the new session; requests after this are signed in. */
export const verifyOtp = async ({ phoneNumber, code }: VerifyOTPRequest) => {
  const session = await fetcher<VerifyOTPRequest, SessionResponse>(
    '/auth/verify',
    {
      method: 'POST',
      authenticated: false,
    },
    { phoneNumber, code },
  );

  await saveTokens(session);

  return { id: session.userId };
};

export const logout = async () => fetcher<EMPTY, void>('/auth/logout', { method: 'POST' });

export const deleteAccount = async () => fetcher<EMPTY, void>('/me', { method: 'DELETE' });

export const getGenres = async () =>
  fetcher<EMPTY, { genres: string[] }>('/genres', {
    method: 'GET',
  });

export const completeProfile = async ({
  username,
  genrePreferences,
  bio,
  city,
}: CompleteProfileRequest) =>
  fetcher<CompleteProfileRequest, { signedUrl: string; token: string; path: string }>(
    '/me/profile',
    {
      method: 'PUT',
    },
    { username, genrePreferences, bio, city },
  );

export const login = async (phoneNumber: string) =>
  fetcher<LoginRequest, EMPTY>(
    '/auth/login',
    {
      method: 'POST',
      authenticated: false,
    },
    { phoneNumber },
  );

export const getUserProfile = async () =>
  fetcher<EMPTY, UserProfileResponse>('/me/profile', {
    method: 'GET',
  });

export const getGenrePreferences = async () =>
  fetcher<EMPTY, { genre: string; isPreferred: boolean }[]>('/me/preferences', {
    method: 'GET',
  });

export const editUserProfile = async ({ username, bio, genrePreferences }: EditProfileRequest) =>
  fetcher<EditProfileRequest, EMPTY>(
    '/me/profile',
    {
      method: 'PATCH',
    },
    {
      username,
      bio,
      genrePreferences,
    },
  );

export const getSignedPfpUploadUrl = async () =>
  fetcher<
    EMPTY,
    {
      signedUrl: string;
      token: string;
      path: string;
    }
  >('/me/pfp/upload', {
    method: 'GET',
  });
