import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  AuthApiError,
  AuthError,
  AuthRetryableFetchError,
  Session,
  User,
} from '@supabase/supabase-js';
import * as authRepo from '../../src/repos/auth.repo.ts';
import * as supabase from '../../src/db/supabase/supabase.ts';
import {
  logUserIn,
  logUserOut,
  refreshSession,
  signUserUp,
  verifyOTP,
} from '../../src/controllers/auth.controller.ts';
import { AuthLocals } from '../../src/middlewares/auth/auth.guard.ts';

type AuthClient = ReturnType<typeof supabase.createAuthClient>;

/** Every controller call creates its own client; this makes that client a fake. */
const mockAuthClient = (auth: Record<string, unknown>) =>
  jest.spyOn(supabase, 'createAuthClient').mockReturnValue({ auth } as unknown as AuthClient);

const noSession = (error: AuthError | null = null) => ({
  data: { user: null, session: null },
  error,
});
const fakeUser = { id: '123' } as User;
const fakeSession = {
  access_token: 'test access token',
  refresh_token: 'test refresh token',
} as Session;

describe('AuthController', () => {
  describe('signUserUp', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest();
      request.body = {
        phoneNumber: '1234',
      };
      response = createResponse();
    });

    it('should respond with 500 if user existence check fails', async () => {
      jest
        .spyOn(authRepo, 'checkIfUserExists')
        .mockImplementationOnce(async () => new Error('test error'));
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('test error');
    });

    it('should respond with 409 conflict if user exists', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(true);
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('Phone number already in use.');
    });

    it('should respond with status from supabase error if present', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      const fakeSupabaseError = {
        status: StatusCodes.BAD_REQUEST,
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no status from supabase error', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      const fakeSupabaseError = {
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 200 if new user and verification code sends', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toBe('Signup verification code sent.');
    });
  });

  describe('verifyOTP', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest();
      response = createResponse();
    });

    it('should succesfully pass the code from req to supabase', async () => {
      request.body = {
        phoneNumber: '123',
        code: '123456',
      };
      const verifyOtp = jest.fn(async () =>
        noSession({ status: StatusCodes.BAD_REQUEST, message: 'fake' } as AuthError),
      );
      mockAuthClient({ verifyOtp });

      await verifyOTP(request, response, jest.fn());

      expect(verifyOtp).toBeCalledWith({ phone: '+123', token: '123456', type: 'sms' });
    });

    it('should respond with supabase status if supabase error', async () => {
      const fakeSupabaseError = {
        status: StatusCodes.BAD_REQUEST,
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ verifyOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no status from supabase error', async () => {
      const fakeSupabaseError = {
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ verifyOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no data or session from supabase', async () => {
      mockAuthClient({ verifyOtp: jest.fn(async () => noSession()) });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('Error verifying OTP.');
    });

    it('should return the new session in the body if verification succeeds', async () => {
      mockAuthClient({
        verifyOtp: jest.fn(async () => ({
          data: { user: fakeUser, session: fakeSession },
          error: null,
        })),
      });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        userId: '123',
        accessToken: 'test access token',
        refreshToken: 'test refresh token',
      });
    });
  });

  // basically duplicate tests as sign up
  // it is essentially the same logic, just doesn't create a user
  describe('logUserIn', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest();
      request.body = {
        phoneNumber: '1234',
      };
      response = createResponse();
    });

    it('should respond with 422 and custom message if user doesnt exist', async () => {
      const fakeSupabaseError = {
        status: StatusCodes.UNPROCESSABLE_ENTITY,
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY);
      expect(response._getJSONData()).toBe("User doesn't exist.");
    });

    it('should respond with supabase status and message if error is not 422', async () => {
      const fakeSupabaseError = {
        status: StatusCodes.BAD_REQUEST,
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no status from supabase error', async () => {
      const fakeSupabaseError = {
        message: 'fake supabase error',
      } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(fakeSupabaseError)) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 200 if valid user and verification code sends', async () => {
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toBe('Login verification code sent.');
    });
  });

  describe('refreshSession', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest({ body: { refreshToken: 'old refresh token' } });
      response = createResponse();
    });

    it('should return the rotated session', async () => {
      const refresh = jest.fn(async () => ({
        data: { user: fakeUser, session: fakeSession },
        error: null,
      }));
      mockAuthClient({ refreshSession: refresh });

      await refreshSession(request, response, jest.fn());

      expect(refresh).toBeCalledWith({ refresh_token: 'old refresh token' });
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        userId: '123',
        accessToken: 'test access token',
        refreshToken: 'test refresh token',
      });
    });

    it('should respond 401 when Supabase rejects the refresh token', async () => {
      mockAuthClient({
        refreshSession: jest.fn(async () =>
          noSession(new AuthApiError('Invalid Refresh Token: Already Used', 400, 'refresh_token_already_used')),
        ),
      });

      await refreshSession(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.UNAUTHORIZED);
      expect(response._getJSONData()).toBe('Session expired. Please log in again.');
    });

    it('should respond 401 when the session was revoked (403)', async () => {
      mockAuthClient({
        refreshSession: jest.fn(async () =>
          noSession(new AuthApiError('Session not found', 403, 'session_not_found')),
        ),
      });

      await refreshSession(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.UNAUTHORIZED);
    });

    it('should respond 429 (not 401) when Supabase rate limits, so the app keeps its tokens', async () => {
      mockAuthClient({
        refreshSession: jest.fn(async () =>
          noSession(new AuthApiError('Request rate limit reached', 429, 'over_request_rate_limit')),
        ),
      });

      await refreshSession(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.TOO_MANY_REQUESTS);
    });

    it('should respond 401 when Supabase returns no session', async () => {
      mockAuthClient({ refreshSession: jest.fn(async () => noSession()) });

      await refreshSession(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.UNAUTHORIZED);
    });

    it('should respond 502 (not 401) when Supabase is unreachable, so the app keeps its tokens', async () => {
      mockAuthClient({
        refreshSession: jest.fn(async () =>
          noSession(new AuthRetryableFetchError('fetch failed', 0)),
        ),
      });

      await refreshSession(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY);
    });

    it('should respond 502 if refreshing throws', async () => {
      mockAuthClient({
        refreshSession: jest.fn(async () => {
          throw new Error('boom');
        }),
      });

      await refreshSession(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY);
    });
  });

  describe('logUserOut', () => {
    const auth: AuthLocals = { user: fakeUser, accessToken: 'caller access token' };
    const mockSignOut = (signOut: jest.Mock) => mockAuthClient({ admin: { signOut } });

    it("should revoke only the caller's current session", async () => {
      const signOut = jest.fn(async () => ({ data: null, error: null }));
      mockSignOut(signOut);
      const response = createResponse({ locals: { auth } });

      await logUserOut(createRequest(), response, jest.fn());

      expect(signOut).toBeCalledWith('caller access token', 'local');
      expect(response.statusCode).toBe(StatusCodes.NO_CONTENT);
    });

    it('should respond 502 if Supabase returns an error', async () => {
      mockSignOut(jest.fn(async () => ({ data: null, error: new AuthError('nope', 500) })));
      const response = createResponse({ locals: { auth } });

      await logUserOut(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY);
    });

    it('should respond 502 if signing out throws', async () => {
      mockSignOut(
        jest.fn(async () => {
          throw new Error('boom');
        }),
      );
      const response = createResponse({ locals: { auth } });

      await logUserOut(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_GATEWAY);
    });
  });
});
