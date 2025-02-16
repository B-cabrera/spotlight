import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import {
  signUpSchema,
  validateAuthData,
} from '../../../src/middlewares/validation/auth.validator.ts';
import { StatusCodes } from 'http-status-codes';
import { Request, Response } from 'express';
import { AuthRoutes } from '../../../src/routes/routes.ts';

describe('AuthValidator', () => {
  describe('signup', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest({
        path: AuthRoutes.SIGNUP,
        method: 'POST',
      });
      response = createResponse();
    });

    it('should except a valid phone number', async () => {
      request.body = {
        phoneNumber: '12063428631',
      };
      const mockNextFn = jest.fn();

      await validateAuthData(request, response, mockNextFn);

      const result = response._getData();

      expect(result.validationErrors).toBeUndefined();
      expect(mockNextFn).toBeCalled();
    });

    it('should reject invalid phone number', async () => {
      request.body = {
        phoneNumber: '123',
      };
      const mockNextFn = jest.fn();

      await validateAuthData(request, response, mockNextFn);

      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Invalid phone number.']);
      expect(mockNextFn).not.toBeCalled();
    });

    it('should show internal error on other error', async () => {
      const mockNextFn = jest.fn();
      const parseMock = jest.spyOn(signUpSchema, 'parse').mockImplementationOnce(() => {
        throw new Error('Internal error');
      });

      await validateAuthData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(mockNextFn).not.toBeCalled();

      parseMock.mockRestore();
    });
  });

  describe('verifyOTP', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;
    let mockNextFn: jest.Mock;

    beforeEach(() => {
      request = createRequest({
        path: AuthRoutes.VERIFY,
        method: 'POST',
      });
      response = createResponse();
      mockNextFn = jest.fn();
    });

    it('should except valid code', async () => {
      request.body = {
        phoneNumber: '12063428631',
        code: '123456',
      };

      await validateAuthData(request, response, mockNextFn);
      const result = response._getData();

      expect(result.validationErrors).toBeUndefined();
      expect(mockNextFn).toBeCalled();
    });

    it('should reject too short code', async () => {
      request.body = {
        phoneNumber: '12063428631',
        code: '23456',
      };

      await validateAuthData(request, response, mockNextFn);
      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Invalid Code.']);
      expect(mockNextFn).not.toBeCalled();
    });

    it('should reject letters in code', async () => {
      request.body = {
        phoneNumber: '12063428631',
        code: 'T23456',
      };

      await validateAuthData(request, response, mockNextFn);
      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Invalid Code.']);
      expect(mockNextFn).not.toBeCalled();
    });

    it('should reject missing code', async () => {
      request.body = {
        phoneNumber: '12063428631',
      };

      await validateAuthData(request, response, mockNextFn);
      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Verification code is required.']);
      expect(mockNextFn).not.toBeCalled();
    });

    it('should reject non-string code', async () => {
      request.body = {
        phoneNumber: '12063428631',
        code: 458,
      };

      await validateAuthData(request, response, mockNextFn);
      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Verification code must be a string.']);
      expect(mockNextFn).not.toBeCalled();
    });
  });

  // duplicate test suite as sign up since the schema is reused
  describe('login', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest({
        path: AuthRoutes.LOGIN,
        method: 'POST',
      });
      response = createResponse();
    });

    it('should except a valid phone number', async () => {
      request.body = {
        phoneNumber: '12063428631',
      };
      const mockNextFn = jest.fn();

      await validateAuthData(request, response, mockNextFn);

      const result = response._getData();

      expect(result.validationErrors).toBeUndefined();
      expect(mockNextFn).toBeCalled();
    });

    it('should reject invalid phone number', async () => {
      request.body = {
        phoneNumber: '123',
      };
      const mockNextFn = jest.fn();

      await validateAuthData(request, response, mockNextFn);

      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Invalid phone number.']);
      expect(mockNextFn).not.toBeCalled();
    });
  });
});
