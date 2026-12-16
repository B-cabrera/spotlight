import { StatusCodes } from 'http-status-codes';
import {
  completeUserProfile,
  deleteAccount,
  editProfile,
  getGenrePreferences,
  getProfile,
  getSignedUploadUrlPfp,
} from '../repos/user.repo.ts';
import { SpotlightError } from '../util/SpotlightError.ts';
import {
  CompleteProfileRequest,
  EditProfileRequest,
  GenrePreferencesResponse,
  PfpUploadUrlResponse,
  UserProfileResponse,
} from '@spotlight/contracts';
import { getAuth } from '../middlewares/auth/auth.guard';
import { ApiHandler } from './ApiHandler';

// Every handler acts on the verified caller from getAuth(res). None of them read a user id from the
// URL, body or headers, so a request can't target anyone else.

export const completeProfile: ApiHandler<PfpUploadUrlResponse, CompleteProfileRequest> = async (
  req,
  res,
) => {
  const result = await completeUserProfile(getAuth(res), req.body);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
};

export const getMyProfile: ApiHandler<UserProfileResponse> = async (req, res) => {
  const result = await getProfile(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
};

export const getMyGenrePreferences: ApiHandler<GenrePreferencesResponse> = async (req, res) => {
  const result = await getGenrePreferences(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
};

export const editMyProfile: ApiHandler<never, EditProfileRequest> = async (req, res) => {
  const result = await editProfile(getAuth(res), req.body);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.NO_CONTENT).end();
};

export const getMyPfpUploadUrl: ApiHandler<PfpUploadUrlResponse> = async (req, res) => {
  const result = await getSignedUploadUrlPfp(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.json(result);
};

export const deleteMyAccount: ApiHandler<never> = async (req, res) => {
  const result = await deleteAccount(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.NO_CONTENT).end();
};
