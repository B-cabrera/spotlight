import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  createRequest,
  createResponse,
  MockRequest,
  MockResponse,
  ResponseCookie,
} from 'node-mocks-http';
import { Request, Response } from 'express';
import * as authRepo from '../../src/repos/auth.repo.ts';
import { StatusCodes } from 'http-status-codes';
import * as supabaseClient from '../../src/db/supabase/supabase.ts';
import { logUserIn, signUserUp, verifyOTP } from '../../src/controllers/auth.controller.ts';
import { AuthError, Session, User } from '@supabase/supabase-js';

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
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('test error');
    });

    it('should respond with 409 conflict if user exists', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(true);
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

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
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no status from supabase error', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      const fakeSupabaseError = {
        message: 'fake supabase error',
      } as AuthError;
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 200 if new user and verification code sends', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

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

      const fakeSupabaseError = {
        status: StatusCodes.BAD_REQUEST,
        message: 'fake supabase error',
      } as AuthError;

      const supabaseSpy = jest
        .spyOn(supabaseClient.supabaseClient.auth, 'verifyOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await verifyOTP(request, response, jest.fn());

      expect(supabaseSpy).toBeCalledWith({ phone: '+123', token: '123456', type: 'sms' });
    });

    it('should respond with supabase status if supabase error', async () => {
      const fakeSupabaseError = {
        status: StatusCodes.BAD_REQUEST,
        message: 'fake supabase error',
      } as AuthError;

      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'verifyOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no status from supabase error', async () => {
      const fakeSupabaseError = {
        message: 'fake supabase error',
      } as AuthError;

      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'verifyOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no data or session from supabase', async () => {
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'verifyOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('Error verifying OTP.');
    });

    it('should respond with set-cookie headers if verification succeeds', async () => {
      const fakeUser = {
        id: '123',
      } as User;
      const fakeSession = {
        access_token: 'test access token',
        refresh_token: 'test refresh token',
      } as Session;

      const expectedCookes: { [name: string]: ResponseCookie } = {
        access_token: {
          value: 'test access token',
          options: {
            sameSite: true,
            httpOnly: true,
          },
        },
        refresh_token: {
          value: 'test refresh token',
          options: {
            sameSite: true,
            httpOnly: true,
          },
        },
      };

      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'verifyOtp')
        .mockResolvedValueOnce({ data: { user: fakeUser, session: fakeSession }, error: null });

      await verifyOTP(request, response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({ id: '123' });
      expect(response.cookies).toStrictEqual(expectedCookes);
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
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.UNPROCESSABLE_ENTITY);
      expect(response._getJSONData()).toBe("User doesn't exist.");
    });

    it('should respond with supabase status and message if error is not 422', async () => {
      const fakeSupabaseError = {
        status: StatusCodes.BAD_REQUEST,
        message: 'fake supabase error',
      } as AuthError;
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 500 if no status from supabase error', async () => {
      const fakeSupabaseError = {
        message: 'fake supabase error',
      } as AuthError;
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: fakeSupabaseError });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('fake supabase error');
    });

    it('should respond with 200 if valid user and verification code sends', async () => {
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

      await logUserIn(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toBe('Login verification code sent.');
    });
  });
});
