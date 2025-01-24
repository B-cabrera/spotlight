import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { Request, Response } from 'express';
import * as authRepo from '../../src/repos/auth.repo.ts';
import { StatusCodes } from 'http-status-codes';
import * as supabaseClient from '../../src/db/supabase/supabase.ts';
import { signUserUp } from '../../src/controllers/auth.controller.ts';
import { AuthError } from '@supabase/supabase-js';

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
      expect(response._getData()).toBe('test error');
    });

    it('should respond with 409 conflict if user exists', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(true);
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getData()).toBe('Phone number already in use.');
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
      expect(response._getData()).toBe('fake supabase error');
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
      expect(response._getData()).toBe('fake supabase error');
    });

    it('should respond with 200 if new user and verification code sends', async () => {
      jest.spyOn(authRepo, 'checkIfUserExists').mockResolvedValueOnce(false);
      jest
        .spyOn(supabaseClient.supabaseClient.auth, 'signInWithOtp')
        .mockResolvedValueOnce({ data: { user: null, session: null }, error: null });

      await signUserUp(request, response, () => {});

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getData()).toBe('Verification code sent.');
    });
  });
});
