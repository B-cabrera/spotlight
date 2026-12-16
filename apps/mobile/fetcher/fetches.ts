import { fetcher } from './fetcher';
import {
  LoginRequest,
  SessionResponse,
  SignUpRequest,
  VerifyOTPRequest,
  CompleteProfileRequest,
  EditProfileRequest,
  GenrePreferencesResponse,
  GenresResponse,
  PfpUploadUrlResponse,
  UserProfileResponse,
} from '@spotlight/contracts';
import { saveTokens } from './tokenService';

type EMPTY = Record<string, never>;

export const signUpWithPhoneNumber = async (phoneNumber: string) =>
  fetcher<SignUpRequest, void>(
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
  fetcher<EMPTY, GenresResponse>('/genres', {
    method: 'GET',
  });

export const completeProfile = async ({
  username,
  genrePreferences,
  bio,
  city,
}: CompleteProfileRequest) =>
  fetcher<CompleteProfileRequest, PfpUploadUrlResponse>(
    '/me/profile',
    {
      method: 'PUT',
    },
    { username, genrePreferences, bio, city },
  );

export const login = async (phoneNumber: string) =>
  fetcher<LoginRequest, void>(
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
  fetcher<EMPTY, GenrePreferencesResponse>('/me/preferences', {
    method: 'GET',
  });

export const editUserProfile = async ({ username, bio, genrePreferences }: EditProfileRequest) =>
  fetcher<EditProfileRequest, void>(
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
  fetcher<EMPTY, PfpUploadUrlResponse>('/me/pfp/upload', {
    method: 'GET',
  });
