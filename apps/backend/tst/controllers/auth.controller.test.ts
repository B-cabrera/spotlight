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
  AUTH_ERROR_MESSAGES,
  logUserIn,
  logUserOut,
  refreshSession,
  signUserUp,
  toAuthErrorResponse,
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
  describe('toAuthErrorResponse', () => {
    const apiError = (message: string, status: number, code?: string) =>
      new AuthApiError(message, status, code);

    type Case = [
      Parameters<typeof toAuthErrorResponse>[1],
      AuthError,
      number,
      keyof typeof AUTH_ERROR_MESSAGES,
    ];

    it.each<Case>([
      [
        'verify',
        apiError('Token has expired or is invalid', 403, 'otp_expired'),
        400,
        'invalidCode',
      ],
      ['verify', apiError('Token has expired or is invalid', 403), 400, 'invalidCode'],
      ['verify', apiError('Invalid token', 400, 'validation_failed'), 400, 'invalidCode'],
      [
        'signup',
        apiError('Invalid phone number format', 400, 'validation_failed'),
        400,
        'invalidPhoneNumber',
      ],
      [
        'login',
        apiError('Invalid phone number format', 400, 'validation_failed'),
        400,
        'invalidPhoneNumber',
      ],
      ['signup', apiError('After 60 seconds', 429, 'over_sms_send_rate_limit'), 429, 'rateLimited'],
      [
        'verify',
        apiError('Request rate limit reached', 429, 'over_request_rate_limit'),
        429,
        'rateLimited',
      ],
      ['login', apiError('Too many', 429), 429, 'rateLimited'],
      ['login', apiError('Signups not allowed for otp', 422, 'otp_disabled'), 404, 'userNotFound'],
      ['login', apiError('User not found', 404, 'user_not_found'), 404, 'userNotFound'],
      ['signup', apiError('Error sending sms: twilio', 400, 'sms_send_failed'), 400, 'smsFailed'],
      ['signup', apiError('Signups not allowed for otp', 422, 'otp_disabled'), 500, 'unexpected'],
      ['verify', apiError('Database error', 500, 'unexpected_failure'), 500, 'unexpected'],
      ['login', new AuthRetryableFetchError('fetch failed', 0), 500, 'unexpected'],
    ])('maps a %s error (case %#)', (flow, error, status, messageKey) => {
      expect(toAuthErrorResponse(error, flow)).toStrictEqual({
        status,
        message: AUTH_ERROR_MESSAGES[messageKey],
      });
    });
  });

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

    it('should respond with a generic 500 if user existence check fails', async () => {
      jest
        .spyOn(authRepo, 'checkIfUserExists')
        .mockImplementationOnce(async () => new Error('relation "users" does not exist'));
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.unexpected);
    });

    it('should respond with 409 conflict if user exists', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(true);
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('Phone number already in use.');
    });

    it('should send a friendly message, not the Supabase one', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      const supabaseError = new AuthApiError(
        'For security purposes, you can only request this after 42 seconds.',
        429,
        'over_sms_send_rate_limit',
      );
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(supabaseError)) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.TOO_MANY_REQUESTS);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.rateLimited);
    });

    it('should respond with a generic 500 for an unknown Supabase error', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      const supabaseError = { message: 'fake supabase error' } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(supabaseError)) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.unexpected);
    });

    it('should respond with 204 if new user and verification code sends', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.NO_CONTENT);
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

    it('should respond 400 with a friendly message for a wrong or expired code', async () => {
      const supabaseError = new AuthApiError('Token has expired or is invalid', 403, 'otp_expired');
      mockAuthClient({ verifyOtp: jest.fn(async () => noSession(supabaseError)) });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.invalidCode);
    });

    it('should respond with a generic 500 for an unknown Supabase error', async () => {
      const supabaseError = { message: 'fake supabase error' } as AuthError;
      mockAuthClient({ verifyOtp: jest.fn(async () => noSession(supabaseError)) });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.unexpected);
    });

    it('should respond with 500 if no data or session from supabase', async () => {
      mockAuthClient({ verifyOtp: jest.fn(async () => noSession()) });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.unexpected);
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

    it('should not create users', async () => {
      const signInWithOtp = jest.fn(async () => noSession());
      mockAuthClient({ signInWithOtp });

      await logUserIn(request, response, () => {});

      expect(signInWithOtp).toBeCalledWith({
        phone: '+1234',
        options: { shouldCreateUser: false },
      });
    });

    it('should respond 404 with a friendly message if the user does not exist', async () => {
      const supabaseError = new AuthApiError('Signups not allowed for otp', 422, 'otp_disabled');
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(supabaseError)) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.NOT_FOUND);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.userNotFound);
    });

    it('should respond with a generic 500 for an unknown Supabase error', async () => {
      const supabaseError = { message: 'fake supabase error' } as AuthError;
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession(supabaseError)) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe(AUTH_ERROR_MESSAGES.unexpected);
    });

    it('should respond with 204 if valid user and verification code sends', async () => {
      mockAuthClient({ signInWithOtp: jest.fn(async () => noSession()) });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.NO_CONTENT);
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
          noSession(
            new AuthApiError(
              'Invalid Refresh Token: Already Used',
              400,
              'refresh_token_already_used',
            ),
          ),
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
