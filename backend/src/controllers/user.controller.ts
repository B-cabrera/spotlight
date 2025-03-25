import { RequestHandler, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { completeUserProfile, confirmProfilePictureUpload } from '../repos/user.repo.ts';
import { SpotlightError } from '../util/SpotlightError.ts';
import { CompleteProfileRequest, ConfirmUploadRequest } from '../../../validation/user.schema';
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

// TODO: remove route once we have a better way to handle this
export const confirmPfpUpload: RequestHandler = async (req: Request, res: Response) => {
  const userId = req.params.id;
  const typedBody = req.body as ConfirmUploadRequest;
  const accessToken = req.get(ACCESS_TOKEN_HEADER)!;

  const result = await confirmProfilePictureUpload(userId, typedBody.fileKey, accessToken);

  if (result instanceof SpotlightError) {
    res.status(result.status).json(result.message);
    return;
  }

  res.status(StatusCodes.OK).json({ message: 'Profile picture upload confirmed' });
  return;
};
