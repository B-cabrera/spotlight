import { RequestHandler } from 'express';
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
import { CompleteProfileRequest, EditProfileRequest } from '../../../../validation/user.schema';
import { getAuth } from '../middlewares/auth/auth.guard';

// Every handler acts on the verified caller from getAuth(res). None of them read a user id from the
// URL, body or headers, so a request can't target anyone else.

export const completeProfile: RequestHandler = async (req, res) => {
  const result = await completeUserProfile(getAuth(res), req.body as CompleteProfileRequest);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
};

export const getMyProfile: RequestHandler = async (req, res) => {
  const result = await getProfile(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
};

export const getMyGenrePreferences: RequestHandler = async (req, res) => {
  const result = await getGenrePreferences(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
};

export const editMyProfile: RequestHandler = async (req, res) => {
  const result = await editProfile(getAuth(res), req.body as EditProfileRequest);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.json('Profile updated succesfully.');
};

export const getMyPfpUploadUrl: RequestHandler = async (req, res) => {
  const result = await getSignedUploadUrlPfp(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.json(result);
};

export const deleteMyAccount: RequestHandler = async (req, res) => {
  const result = await deleteAccount(getAuth(res));

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.NO_CONTENT).send();
};
