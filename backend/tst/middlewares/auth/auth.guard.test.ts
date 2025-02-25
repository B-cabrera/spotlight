import { describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { Request, Response } from 'express';
import {
  guardProtectedRoutes,
  SET_ACCESS_TOKEN_HEADER,
  SET_REFRESH_TOKEN_HEADER,
} from '../../../src/middlewares/auth/auth.guard.ts';
import * as supabaseClient from '../../../src/db/supabase/supabase.ts';
import { StatusCodes } from 'http-status-codes';
import { AuthError, Session, User } from '@supabase/supabase-js';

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
      headers: {
        'Spotlight-Access': 'access',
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
      headers: {
        'Spotlight-Access': 'access',
        'Spotlight-Refresh': 'refresh',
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
      headers: {
        'Spotlight-Access': 'access',
        'Spotlight-Refresh': 'refresh',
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

  it('should return auth error status if refresh fails', async () => {
    request = createRequest({
      path: '/my/protected/path',
      headers: {
        'Spotlight-Access': 'access',
        'Spotlight-Refresh': 'refresh',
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
        error: new AuthError('test message', StatusCodes.IM_A_TEAPOT),
      });

    await guardProtectedRoutes(request, response, jest.fn());

    expect(response._getStatusCode()).toBe(StatusCodes.IM_A_TEAPOT);
    expect(response._getJSONData()).toBe('test message');
    expect(refreshSpy).toBeCalled();
  });

  it('should return 500 if no status in auth error on refresh failure', async () => {
    request = createRequest({
      path: '/my/protected/path',
      headers: {
        'Spotlight-Access': 'access',
        'Spotlight-Refresh': 'refresh',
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
        error: new AuthError('test message'),
      });

    await guardProtectedRoutes(request, response, jest.fn());

    expect(response._getStatusCode()).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
    expect(response._getJSONData()).toBe('test message');
    expect(refreshSpy).toBeCalled();
  });

  it('should add the set token headers if the token are present', async () => {
    request = createRequest({
      path: '/my/protected/path',
      headers: {
        'Spotlight-Access': 'access',
        'Spotlight-Refresh': 'refresh',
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
          user: {
            id: 'user-1234',
          } as User,
          session: { access_token: 'new_access', refresh_token: 'new_refresh' } as Session,
        },
        error: null,
      });
    const mockNextFn = jest.fn();

    await guardProtectedRoutes(request, response, mockNextFn);

    console.log(response._getData());

    expect(refreshSpy).toBeCalled();
    expect(response.getHeader(SET_ACCESS_TOKEN_HEADER)).toStrictEqual('new_access');
    expect(response.getHeader(SET_REFRESH_TOKEN_HEADER)).toStrictEqual('new_refresh');
    expect(mockNextFn).toBeCalled();
  });
});
