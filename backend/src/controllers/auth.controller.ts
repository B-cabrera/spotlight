import { Request, RequestHandler, Response } from 'express';
import { supabaseClient } from '../db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';
import { checkIfUserExists } from '../repos/auth.repo.ts';
import { LoggerFactory } from '../../logger.ts';
import {
  LoginRequest,
  SignUpRequest,
  VerifyOTPRequest,
} from '../middlewares/validation/auth/auth.validator.ts';

const LOGGER = LoggerFactory.get('auth.controller.ts');

export const signUserUp: RequestHandler = async (req: Request, res: Response) => {
  const { phoneNumber } = req.body as SignUpRequest;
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
    LOGGER.error(`Error sending signup OTP: ${error.message}`);

    if (error.status) {
      res.status(error.status).send(error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(error.message);
    return;
  }

  res.status(StatusCodes.OK).send('Signup verification code sent.');
  return;
};

export const verifyOTP: RequestHandler = async (req: Request, res: Response) => {
  const { phoneNumber, code } = req.body as VerifyOTPRequest;

  const { data, error } = await supabaseClient.auth.verifyOtp({
    phone: `+${phoneNumber}`,
    token: code,
    type: 'sms',
  });

  if (error) {
    LOGGER.error(`Error verifying OTP: ${error.message}`);

    if (error.status) {
      res.status(error.status).send(error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(error.message);
    return;
  }

  if (!data.session || !data.user) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send('Error verifying OTP.');
    return;
  }

  res
    .status(StatusCodes.OK)
    .cookie('access_token', data.session.access_token, {
      sameSite: true,
      httpOnly: true,
    })
    .cookie('refresh_token', data.session.refresh_token, {
      sameSite: true,
      httpOnly: true,
    })
    .send({ id: data.user.id });
};

export const logUserIn: RequestHandler = async (req: Request, res: Response) => {
  const { phoneNumber } = req.body as LoginRequest;

  const { error } = await supabaseClient.auth.signInWithOtp({
    phone: `+${phoneNumber}`,
    options: {
      shouldCreateUser: false,
    },
  });

  if (error) {
    if (error.status) {
      // supabase sends 422 here if user doesn't exist
      res.status(error.status).send(error.status == 422 ? "User doesn't exist." : error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(error.message);
    return;
  }

  res.status(StatusCodes.OK).send('Login verification code sent.');
  return;
};
