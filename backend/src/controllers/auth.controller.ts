import { Request, RequestHandler, Response } from 'express';
import { supabaseClient } from '../db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';
import { checkIfUserExists } from '../repos/auth.repo.ts';
import { LoggerFactory } from '../../logger.ts';
import { signUpSchema } from '../middlewares/validation/auth/auth.validator.ts';
import { z } from 'zod';

const LOGGER = LoggerFactory.get('auth.controller.ts');

export const signUserUp: RequestHandler = async (req: Request, res: Response) => {
  const { phoneNumber } = req.body as z.infer<typeof signUpSchema>;
  const userExists = await checkIfUserExists(phoneNumber);

  if (userExists instanceof Error) {
    res.send(StatusCodes.INTERNAL_SERVER_ERROR).send(userExists.message);
    return;
  }

  if (userExists) {
    // user already exists...
    res.status(StatusCodes.CONFLICT).send('Phone number already in use.');
    return;
  }

  const { error } = await supabaseClient.auth.signInWithOtp({ phone: `+${phoneNumber}` });

  if (error) {
    LOGGER.error(`Error sending OTP: ${error.message}`);

    if (error.status) {
      res.status(error.status).send(error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(error.message);
    return;
  }

  res.status(StatusCodes.OK).send('Verification code sent.');
  return;
};
