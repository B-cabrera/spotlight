import { RequestHandler, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { completeUserProfile } from '../repos/user.repo.ts';
import { SpotlightError } from '../util/SpotlightError.ts';
import { CompleteProfileRequest } from '../../../validation/user.schema';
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
