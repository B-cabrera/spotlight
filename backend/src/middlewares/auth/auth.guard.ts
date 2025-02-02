import { RequestHandler } from 'express';
import { supabaseClient } from '../../db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';

export const guardProtectedRoutes: RequestHandler = async (req, res, next) => {
  const access_token = req.cookies['access_token'];
  const refresh_token = req.cookies['refresh_token'];

  // 401 off the bat if they don't even have the tokens
  if (!access_token || !refresh_token) {
    res.status(StatusCodes.UNAUTHORIZED).send('Unauthorized');
    return;
  }

  let user = await verifyAccessToken(access_token as string);

  if (!user) user = await refreshAccessToken(refresh_token as string);

  if (user) {
    req.body.callerId = user.id;
    next();
    return;
  }

  res.status(StatusCodes.UNAUTHORIZED).send('Unauthorized');
};

const verifyAccessToken = async (accessToken: string) => {
  const {
    data: { user },
  } = await supabaseClient.auth.getUser(accessToken);

  return user;
};

const refreshAccessToken = async (refresh_token: string) => {
  const {
    data: { user },
  } = await supabaseClient.auth.refreshSession({ refresh_token });

  return user;
};
