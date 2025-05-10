import { fetcher } from './fetcher';
import { LoginRequest, SignUpRequest, VerifyOTPRequest } from '../../validation/auth.schema';
import { CompleteProfileRequest, EditProfileRequest } from '../../validation/user.schema';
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
    `/user/${await retrieveInfo('userId')}/profile`,
    {
      method: 'PUT',
    },
    { username, genrePreferences, bio, city }
  );

export const login = async (phoneNumber: string) =>
  fetcher<LoginRequest, {}>(
    '/auth/login',
    {
      method: 'POST',
    },
    { phoneNumber }
  );

export const getUserProfile = async () =>
  fetcher<
    {},
    {
      userId: string;
      username: string;
      userBio: string | null;
      userCity: string;
      supporterCount: number;
      supportingCount: number;
      initPosts: {
        id: number;
        artistId: string | null;
        genre: number | null;
        songId: number | null;
        submittedForSpotlight: boolean | null;
        submittedTimestamp: Date | null;
        spotlightedTimestamp: Date | null;
      }[];
      pfpLink: string | null;
      totalPostCount: number;
    }
  >(`/user/${await retrieveInfo('userId')}/profile`, {
    method: 'GET',
  });

export const getGenrePreferences = async () =>
  fetcher<{}, { genre: string; isPreferred: boolean }[]>(
    `/user/${await retrieveInfo('userId')}/preferences`,
    {
      method: 'GET',
    }
  );

export const editUserProfile = async ({ username, bio, genrePreferences }: EditProfileRequest) =>
  fetcher<EditProfileRequest, {}>(
    `/user/${await retrieveInfo('userId')}/profile`,
    {
      method: 'PATCH',
    },
    {
      username,
      bio,
      genrePreferences,
    }
  );
