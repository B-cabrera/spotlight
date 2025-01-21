import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { AuthRoutes } from '../../../src/routes/auth.router.ts';
import {
  signUpSchema,
  validateAuthData,
} from '../../../src/middlewares/validation/auth/auth.validator.ts';
import { StatusCodes } from 'http-status-codes';
import { Request, Response } from 'express';

describe('AuthValidator', () => {
  describe('signup', () => {
    let request: MockRequest<Request>;
    let response: MockResponse<Response>;

    beforeEach(() => {
      request = createRequest({
        path: AuthRoutes.SIGNUP,
      });
      response = createResponse();
    });

    it('should except a valid phone number', () => {
      request.body = {
        phoneNumber: '12063428631',
      };
      const mockNextFn = jest.fn();

      validateAuthData(request, response, mockNextFn);

      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(result.validationErrors).toBeUndefined();
      expect(mockNextFn).toBeCalled();
    });

    it('should reject invalid phone number', () => {
      request.body = {
        phoneNumber: '123',
      };
      const mockNextFn = jest.fn();

      validateAuthData(request, response, mockNextFn);

      const result = response._getData();

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(result.validationErrors).toStrictEqual(['Invalid phone number.']);
      expect(mockNextFn).not.toBeCalled();
    });

    it('should show internal error on other error', () => {
      const mockNextFn = jest.fn();
      jest.spyOn(signUpSchema, 'parse').mockImplementation(() => {
        throw new Error('Internal error');
      });

      validateAuthData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(mockNextFn).not.toBeCalled();
    });
  });
});
