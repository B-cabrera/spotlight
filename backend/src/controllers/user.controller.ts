import { RequestHandler, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  completeUserProfile,
  editProfile,
  getGenrePreferences,
  getProfile,
  getSignedUploadUrlPfp,
} from '../repos/user.repo.ts';
import { SpotlightError } from '../util/SpotlightError.ts';
import { CompleteProfileRequest, EditProfileRequest } from '../../../validation/user.schema';
import { ACCESS_TOKEN_HEADER } from '../middlewares/auth/auth.guard';

export const completeProfile: RequestHandler = async (req: Request, res: Response) => {
  const typedBody = req.body as CompleteProfileRequest;
  const userId = req.params.id;

  // assertion safe here bc auth guard would have blocked request if this was undefined
  const accessToken = req.get(ACCESS_TOKEN_HEADER)!;

  const completionResult = await completeUserProfile(userId, typedBody, accessToken);

  if (completionResult instanceof SpotlightError) {
    res.status(completionResult.status).json(completionResult.message);
    return;
  }

  res.status(StatusCodes.OK).json(completionResult);
};

export const getUserProfile: RequestHandler = async (req, res) => {
  const userId = req.params.id;

  const accessToken = req.get(ACCESS_TOKEN_HEADER)!;

  const result = await getProfile(userId, accessToken);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
  return;
};

export const getUserGenrePreferences: RequestHandler = async (req, res) => {
  const userId = req.params.id;

  const accessToken = req.get(ACCESS_TOKEN_HEADER)!;

  const result = await getGenrePreferences(userId, accessToken);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json(result);
  return;
};

export const editUserProfile: RequestHandler = async (req, res) => {
  const userId = req.params.id;
  const accessToken = req.get(ACCESS_TOKEN_HEADER)!;
  const typedBody = req.body as EditProfileRequest;

  const result = await editProfile(userId, accessToken, typedBody);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.json('Profile updated succesfully.');
  return;
};

export const getSignedPfpUploadUrl: RequestHandler = async (req, res) => {
  const userId = req.params.id;

  const result = await getSignedUploadUrlPfp(userId);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.json(result);
};
