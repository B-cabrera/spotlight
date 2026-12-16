import { describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse } from 'node-mocks-http';
import { StatusCodes } from 'http-status-codes';
import { AuthError, User } from '@supabase/supabase-js';
import {
  AuthLocals,
  getAuth,
  guardProtectedRoutes,
} from '../../../src/middlewares/auth/auth.guard.ts';
import * as supabase from '../../../src/db/supabase/supabase.ts';

type AuthClient = ReturnType<typeof supabase.createAuthClient>;

const mockAuthClient = (auth: Record<string, unknown>) =>
  jest.spyOn(supabase, 'createAuthClient').mockReturnValue({ auth } as unknown as AuthClient);

const user = { id: 'user-123' } as User;

describe('Auth Guard', () => {
  it('should return 401 if there is no Authorization header', async () => {
    const getUser = jest.fn();
    mockAuthClient({ getUser });
    const request = createRequest();
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(response._getJSONData()).toBe('Unauthorized');
    expect(next).not.toBeCalled();
    expect(getUser).not.toBeCalled();
  });

  it('should return 401 if the Authorization header is not a Bearer token', async () => {
    const request = createRequest({ headers: { Authorization: 'Token abc' } });
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(next).not.toBeCalled();
  });

  it('should ignore the old Spotlight-Access header', async () => {
    const request = createRequest({ headers: { 'Spotlight-Access': 'token' } });
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(next).not.toBeCalled();
  });

  it('should return 401 for a token Supabase rejects, even with a valid refresh token', async () => {
    // regression: the old guard fell back to the refresh token, then let controllers use the
    // unverified access token
    const refreshSession = jest.fn();
    mockAuthClient({
      getUser: jest.fn(async () => ({
        data: { user: null },
        error: new AuthError('bad jwt', 401),
      })),
      refreshSession,
    });
    const request = createRequest({
      headers: { Authorization: 'Bearer forged-token', 'Spotlight-Refresh': 'valid-refresh' },
    });
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(response._getStatusCode()).toBe(StatusCodes.UNAUTHORIZED);
    expect(next).not.toBeCalled();
    expect(refreshSession).not.toBeCalled();
    expect(response.locals.auth).toBeUndefined();
  });

  it('should store the verified user and token on res.locals.auth', async () => {
    const getUser = jest.fn(async () => ({ data: { user }, error: null }));
    mockAuthClient({ getUser });
    const request = createRequest({ headers: { Authorization: 'Bearer good-token' } });
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(getUser).toBeCalledWith('good-token');
    expect(next).toBeCalled();
    expect(response.locals.auth).toStrictEqual({ user, accessToken: 'good-token' });
  });

  it('should accept the Bearer scheme in any case', async () => {
    const getUser = jest.fn(async () => ({ data: { user }, error: null }));
    mockAuthClient({ getUser });
    const request = createRequest({ headers: { Authorization: 'bearer good-token' } });
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(getUser).toBeCalledWith('good-token');
    expect(next).toBeCalled();
  });

  it('should return 500 if verifying the token throws', async () => {
    mockAuthClient({
      getUser: jest.fn(async () => {
        throw new Error('network down');
      }),
    });
    const request = createRequest({ headers: { Authorization: 'Bearer good-token' } });
    const response = createResponse();
    const next = jest.fn();

    await guardProtectedRoutes(request, response, next);

    expect(response._getStatusCode()).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
    expect(next).not.toBeCalled();
  });

  describe('getAuth', () => {
    it('should return the verified caller', () => {
      const auth: AuthLocals = { user, accessToken: 'good-token' };
      const response = createResponse({ locals: { auth } });

      expect(getAuth(response)).toBe(auth);
    });

    it('should throw on a route without the guard', () => {
      expect(() => getAuth(createResponse())).toThrow('guardProtectedRoutes');
    });
  });
});
