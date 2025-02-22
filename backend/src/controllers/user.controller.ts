import { RequestHandler, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { completeUserProfile } from '../repos/user.repo.ts';
import { SpotlightError } from '../util/SpotlightError.ts';
import { CompleteProfileRequest } from '../../../validation/user.schema';

export const completeProfile: RequestHandler = async (req: Request, res: Response) => {
  const typedBody = req.body as CompleteProfileRequest;
  const userId = req.params.id;

  const completionResult = await completeUserProfile(userId, typedBody, req.cookies.access_token);

  if (completionResult instanceof SpotlightError) {
    res.status(completionResult.status).json(completionResult.message);
    return;
  }

  res.status(StatusCodes.OK).json(completionResult);
};
