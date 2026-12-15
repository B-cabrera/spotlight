import { RequestHandler, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { User } from '@supabase/supabase-js';
import { createAuthClient } from '../../db/supabase/supabase.ts';
import { LoggerFactory } from '../../../logger';

const LOGGER = LoggerFactory.get('auth.guard.ts');
// the auth scheme is case-insensitive (RFC 7235), so "bearer" and "BEARER" are valid too
const BEARER_TOKEN = /^bearer\s+(\S+)\s*$/i;

/** What `guardProtectedRoutes` verified. The only source of the caller's identity. */
export type AuthLocals = {
  user: User;
  /** The exact token Supabase verified for `user`. */
  accessToken: string;
};

/**
 * Verifies the `Authorization: Bearer <access token>` header with Supabase and stores the verified
 * user on `res.locals.auth`. Responds 401 when the token is missing, invalid or expired; the app then
 * refreshes its session through `POST /auth/refresh` and retries.
 *
 * Code after this middleware must read the caller from `getAuth(res)`, never from the request.
 */
export const guardProtectedRoutes: RequestHandler = async (req, res, next) => {
  const accessToken = req.get('Authorization')?.match(BEARER_TOKEN)?.[1];

  if (!accessToken) {
    res.status(StatusCodes.UNAUTHORIZED).json('Unauthorized');
    return;
  }

  try {
    const { data, error } = await createAuthClient().auth.getUser(accessToken);

    if (error || !data.user) {
      res.status(StatusCodes.UNAUTHORIZED).json('Unauthorized');
      return;
    }

    const auth: AuthLocals = { user: data.user, accessToken };
    res.locals.auth = auth;
  } catch (error) {
    LOGGER.error('Failed to verify access token', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json('Could not verify session.');
    return;
  }

  next();
};

/** The verified caller. Throws if the route forgot `guardProtectedRoutes`, so that fails loudly. */
export function getAuth(res: Response): AuthLocals {
  const auth = res.locals.auth as AuthLocals | undefined;

  if (!auth) {
    throw new Error('getAuth() used on a route without guardProtectedRoutes');
  }

  return auth;
}
