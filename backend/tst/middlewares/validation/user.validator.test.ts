import { describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse } from 'node-mocks-http';
import { StatusCodes } from 'http-status-codes';
import { completeProfileSchema } from '../../../../validation/user.schema';
import { validateUserRouteData } from '../../../src/middlewares/validation/user.validator';

describe('UserValidator', () => {
  describe('/:id/profile completeProfile', () => {
    it('should reject invalid uuid', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '123',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({ validationErrors: ['Invalid uuid'] });
    });

    it('should flag all required fields if missing', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {},
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: [
          'Username is required.',
          'Genre preferences are required.',
          'City is required.',
        ],
      });
    });

    it('should reject invalid username', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {
          username: 'u',
          genrePreferences: ['test '],
          city: 'test city',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Username must be longer than 3 characters and shorter than 30'],
      });
    });

    it('should flag empty preferences', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {
          username: 'usernamec',
          genrePreferences: [],
          city: 'test city',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Genre preferences should not be empty'],
      });
    });

    it('should flag long bio', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {
          username: 'usernamec',
          genrePreferences: ['test'],
          city: 'test city',
          bio:
            'ejrjefjdfjdkfjkdjfdjfkdjfkdjfkdjfkdjfkd' +
            'jkfjdkfjdkfjdfjdjfkdjfkdjfkdjfkdjkfdjkfjd' +
            'kfjkdfjkdjfkdjfkdjfkdjfkdjfkdjfkdjfkdjkfjdkfjdkfjdkfjdkfj',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Bio must be no longer than 100 characters.'],
      });
    });

    it('should flag invalid city', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {
          username: 'usernamec',
          genrePreferences: ['test'],
          city: 't1st city',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Invalid city.'],
      });
    });

    it('should allow valid values', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {
          username: 'usernamec',
          genrePreferences: ['test'],
          city: 'test city',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(mockNextFn).toBeCalled();
    });

    it('should respond with 500 for other errors', async () => {
      const request = createRequest({
        method: 'PUT',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {
          username: 'usernamec',
          genrePreferences: ['test'],
          city: 'test city',
        },
      });
      jest.spyOn(completeProfileSchema, 'parse').mockImplementationOnce(() => {
        throw Error('fake erro');
      });

      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(mockNextFn).not.toBeCalled();
    });
  });

  describe('/:id/profile getUserProfile', () => {
    it('should reject invalid uuid', async () => {
      const request = createRequest({
        method: 'GET',
        path: '/123/profile',
        params: {
          id: '123',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({ validationErrors: ['Invalid uuid'] });
    });
  });

  describe('/:id/preferences getUserGenrePreferences', () => {
    it('should reject invalid uuid', async () => {
      const request = createRequest({
        method: 'GET',
        path: '/123/preferences',
        params: {
          id: '123',
        },
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({ validationErrors: ['Invalid uuid'] });
    });
  });

  describe('/:id/profile editUserProfile', () => {
    it('should enforce at least one update', async () => {
      const request = createRequest({
        method: 'PATCH',
        path: '/123/profile',
        params: {
          id: '00000000-0000-0000-0000-000000000012',
        },
        body: {},
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['One field has to present to edit profile'],
      });
    });
    it('should reject invalid uuid', async () => {
      const request = createRequest({
        method: 'PATCH',
        path: '/123/profile',
        params: {
          id: '123',
        },
        body: {},
      });
      const response = createResponse();
      const mockNextFn = jest.fn();

      await validateUserRouteData(request, response, mockNextFn);

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({ validationErrors: ['Invalid uuid'] });
    });
  });
});
