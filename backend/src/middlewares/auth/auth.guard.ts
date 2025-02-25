import { RequestHandler } from 'express';
import { supabaseClient } from '../../db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';
import { AuthError } from '@supabase/supabase-js';

export const ACCESS_TOKEN_HEADER = 'Spotlight-Access';
export const REFRESH_TOKEN_HEADER = 'Spotlight-Refresh';

export const SET_ACCESS_TOKEN_HEADER = 'Set-Spotlight-Access';
export const SET_REFRESH_TOKEN_HEADER = 'Set-Spotlight-Refresh';

export const guardProtectedRoutes: RequestHandler = async (req, res, next) => {
  const access_token = req.get(ACCESS_TOKEN_HEADER);
  const refresh_token = req.get(REFRESH_TOKEN_HEADER);

  // 401 off the bat if they don't even have the tokens
  if (!access_token || !refresh_token) {
    res.status(StatusCodes.UNAUTHORIZED).json('Unauthorized');
    return;
  }

  let user = await verifyAccessToken(access_token as string);

  if (!user) {
    const refreshResult = await refreshAccessToken(refresh_token as string);

    if (refreshResult instanceof AuthError) {
      // something went wrong refreshing the token
      res.status(refreshResult.status ?? 500).json(refreshResult.message);
      return;
    }

    user = refreshResult.user;

    if (refreshResult.accessToken) {
      res.set(SET_ACCESS_TOKEN_HEADER, refreshResult.accessToken);
    }

    if (refreshResult.refreshToken) {
      res.set(SET_REFRESH_TOKEN_HEADER, refreshResult.refreshToken);
    }
  }

  if (user) {
    req.body.callerId = user.id;
    next();
    return;
  }

  res.status(StatusCodes.UNAUTHORIZED).json('Unauthorized');
};

const verifyAccessToken = async (accessToken: string) => {
  const {
    data: { user },
  } = await supabaseClient.auth.getUser(accessToken);

  return user;
};

const refreshAccessToken = async (refresh_token: string) => {
  const { data, error } = await supabaseClient.auth.refreshSession({ refresh_token });

  if (error) return error;

  return {
    user: data.user,
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
  };
};
