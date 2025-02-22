import { describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { Request, Response } from 'express';
import { guardProtectedRoutes } from '../../../src/middlewares/auth/auth.guard.ts';
import * as supabaseClient from '../../../src/db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';
import { AuthError, User } from '@supabase/supabase-js';

describe('Auth Guard', () => {
  let request: MockRequest<Request>;
  let response: MockResponse<Response>;

  it('should return 401 if no access token', async () => {
    request = createRequest({
      path: '/my/protected/path',
    });
    response = createResponse();

    const mockNextFn = jest.fn();

    await guardProtectedRoutes(request, response, mockNextFn);

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(response._getJSONData()).toEqual('Unauthorized');
  });

  it('should return 401 if no refresh token', async () => {
    request = createRequest({
      path: '/my/protected/path',
      cookies: {
        access_token: '',
      },
    });
    response = createResponse();

    const mockNextFn = jest.fn();

    await guardProtectedRoutes(request, response, mockNextFn);

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(response._getJSONData()).toBe('Unauthorized');
  });

  it('should try to refresh token if access token is invalid', async () => {
    request = createRequest({
      path: '/my/protected/path',
      cookies: {
        access_token: 'access',
        refresh_token: 'refresh',
      },
    });
    response = createResponse();

    jest.spyOn(supabaseClient.supabaseClient.auth, 'getUser').mockResolvedValueOnce({
      data: {
        user: null,
      },
      error: {} as AuthError,
    });
    const refreshSpy = jest
      .spyOn(supabaseClient.supabaseClient.auth, 'refreshSession')
      .mockResolvedValueOnce({
        data: {
          user: null,
          session: null,
        },
        error: null,
      });

    await guardProtectedRoutes(request, response, jest.fn());

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(response._getJSONData()).toBe('Unauthorized');
    expect(refreshSpy).toBeCalled();
  });

  it('should inject auth user id field in response for valid tokens', async () => {
    request = createRequest({
      path: '/my/protected/path',
      cookies: {
        access_token: 'access',
        refresh_token: 'refresh',
      },
    });
    response = createResponse();

    jest.spyOn(supabaseClient.supabaseClient.auth, 'getUser').mockResolvedValueOnce({
      data: {
        user: {
          id: 'user-123',
        } as User,
      },
      error: null,
    });
    const mockNextFn = jest.fn();

    await guardProtectedRoutes(request, response, mockNextFn);

    expect(mockNextFn).toBeCalled();
    expect(request.body.callerId).toBe('user-123');
  });
});
