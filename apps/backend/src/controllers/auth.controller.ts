import { isAuthApiError } from '@supabase/supabase-js';
import { createAuthClient } from '../db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';
import { checkIfUserExists } from '../repos/auth.repo.ts';
import { LoggerFactory } from '../../logger.ts';
import { getAuth } from '../middlewares/auth/auth.guard.ts';
import { ApiHandler } from './ApiHandler.ts';
import {
  LoginRequest,
  RefreshSessionRequest,
  SessionResponse,
  SignUpRequest,
  VerifyOTPRequest,
} from '@spotlight/contracts';

const LOGGER = LoggerFactory.get('auth.controller.ts');

/** Supabase answers these when the refresh token itself is invalid, expired, revoked or reused. */
const SESSION_OVER_STATUSES = new Set<number>([
  StatusCodes.BAD_REQUEST,
  StatusCodes.UNAUTHORIZED,
  StatusCodes.FORBIDDEN,
]);

export const signUserUp: ApiHandler<never, SignUpRequest> = async (req, res) => {
  const { phoneNumber } = req.body;
  const userExists = await checkIfUserExists(phoneNumber);

  if (userExists instanceof Error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(userExists.message);
    return;
  }

  if (userExists) {
    // user already exists...
    res.status(StatusCodes.CONFLICT).json('Phone number already in use.');
    return;
  }

  const { error } = await createAuthClient().auth.signInWithOtp({ phone: `+${phoneNumber}` });

  if (error) {
    LOGGER.error(`Error sending signup OTP: ${error.message}`);

    if (error.status) {
      res.status(error.status).json(error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(error.message);
    return;
  }

  res.status(StatusCodes.NO_CONTENT).end();
};

export const verifyOTP: ApiHandler<SessionResponse, VerifyOTPRequest> = async (req, res) => {
  const { phoneNumber, code } = req.body;

  const { data, error } = await createAuthClient().auth.verifyOtp({
    phone: `+${phoneNumber}`,
    token: code,
    type: 'sms',
  });

  if (error) {
    LOGGER.error(`Error verifying OTP: ${error.message}`);

    if (error.status) {
      res.status(error.status).json(error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(error.message);
    return;
  }

  if (!data.session || !data.user) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json('Error verifying OTP.');
    return;
  }

  const session: SessionResponse = {
    userId: data.user.id,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
  };
  res.status(StatusCodes.OK).json(session);
};

export const logUserIn: ApiHandler<never, LoginRequest> = async (req, res) => {
  const { phoneNumber } = req.body;

  const { error } = await createAuthClient().auth.signInWithOtp({
    phone: `+${phoneNumber}`,
    options: {
      shouldCreateUser: false,
    },
  });

  if (error) {
    if (error.status) {
      // supabase sends 422 here if user doesn't exist
      res.status(error.status).json(error.status == 422 ? "User doesn't exist." : error.message);
      return;
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(error.message);
    return;
  }

  res.status(StatusCodes.NO_CONTENT).end();
};

/**
 * Trades a refresh token for a new session. Supabase rotates refresh tokens, so the app must store
 * both returned tokens and stop using the old refresh token.
 *
 * 401 means the session is gone for good (revoked, expired or already used), so the app signs out.
 * Anything else keeps the app's tokens so it can retry: 429 when Supabase is rate limiting, and 502
 * for everything else (Supabase unreachable, etc.).
 */
export const refreshSession: ApiHandler<SessionResponse, RefreshSessionRequest> = async (
  req,
  res,
) => {
  const { refreshToken } = req.body;

  try {
    const { data, error } = await createAuthClient().auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error) {
      if (isAuthApiError(error) && SESSION_OVER_STATUSES.has(error.status)) {
        res.status(StatusCodes.UNAUTHORIZED).json('Session expired. Please log in again.');
        return;
      }

      if (isAuthApiError(error) && error.status === StatusCodes.TOO_MANY_REQUESTS) {
        res.status(StatusCodes.TOO_MANY_REQUESTS).json('Too many requests. Please try again soon.');
        return;
      }

      LOGGER.error(`Error refreshing session: ${error.message}`);
      res.status(StatusCodes.BAD_GATEWAY).json('Could not refresh session.');
      return;
    }

    if (!data.session || !data.user) {
      res.status(StatusCodes.UNAUTHORIZED).json('Session expired. Please log in again.');
      return;
    }

    const session: SessionResponse = {
      userId: data.user.id,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    };
    res.status(StatusCodes.OK).json(session);
  } catch (error) {
    LOGGER.error('Error refreshing session', error);
    res.status(StatusCodes.BAD_GATEWAY).json('Could not refresh session.');
  }
};

/**
 * Revokes the caller's current session on Supabase (this device only), so its refresh token
 * stops working. The app deletes its tokens whatever this returns.
 */
export const logUserOut: ApiHandler<never> = async (req, res) => {
  const { accessToken } = getAuth(res);

  try {
    const { error } = await createAuthClient().auth.admin.signOut(accessToken, 'local');

    if (error) {
      LOGGER.error(`Error logging out: ${error.message}`);
      res.status(StatusCodes.BAD_GATEWAY).json('Could not log out.');
      return;
    }

    res.status(StatusCodes.NO_CONTENT).end();
  } catch (error) {
    LOGGER.error('Error logging out', error);
    res.status(StatusCodes.BAD_GATEWAY).json('Could not log out.');
  }
};
