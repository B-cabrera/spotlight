import { describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse } from 'node-mocks-http';
import { StatusCodes } from 'http-status-codes';
import { completeProfileSchema } from '@spotlight/contracts';
import { validateMeRouteData } from '../../../src/middlewares/validation/me.validator';

const validProfile = {
  username: 'usernamec',
  genrePreferences: ['test'],
  city: 'test city',
};

const validate = async (method: 'GET' | 'PUT' | 'PATCH', path: string, body?: object) => {
  const request = createRequest({ method, path, body });
  const response = createResponse();
  const next = jest.fn();

  await validateMeRouteData(request, response, next);

  return { request, response, next };
};

describe('MeValidator', () => {
  describe('PUT /profile completeProfile', () => {
    it('should flag all required fields if missing', async () => {
      const { response, next } = await validate('PUT', '/profile', {});

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: [
          'Username is required.',
          'Genre preferences are required.',
          'City is required.',
        ],
      });
      expect(next).not.toBeCalled();
    });

    it('should reject invalid username', async () => {
      const { response } = await validate('PUT', '/profile', { ...validProfile, username: 'u' });

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Username must be longer than 3 characters and shorter than 30'],
      });
    });

    it('should flag empty preferences', async () => {
      const { response } = await validate('PUT', '/profile', {
        ...validProfile,
        genrePreferences: [],
      });

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Genre preferences should not be empty'],
      });
    });

    it('should flag long bio', async () => {
      const { response } = await validate('PUT', '/profile', {
        ...validProfile,
        bio: 'a'.repeat(101),
      });

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['Bio must be no longer than 100 characters.'],
      });
    });

    it('should flag invalid city', async () => {
      const { response } = await validate('PUT', '/profile', { ...validProfile, city: '123' });

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({ validationErrors: ['Invalid city.'] });
    });

    it('should allow valid values', async () => {
      const { response, next } = await validate('PUT', '/profile', validProfile);

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(next).toBeCalled();
    });

    it('should strip fields that are not in the schema, like a user id', async () => {
      const { request, next } = await validate('PUT', '/profile', {
        ...validProfile,
        userId: 'someone-else',
      });

      expect(next).toBeCalled();
      expect(request.body).toStrictEqual(validProfile);
    });

    it('should respond with 500 for other errors', async () => {
      jest.spyOn(completeProfileSchema, 'parse').mockImplementationOnce(() => {
        throw Error('fake erro');
      });

      const { response, next } = await validate('PUT', '/profile', validProfile);

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(next).not.toBeCalled();
    });
  });

  describe('PATCH /profile editProfile', () => {
    it('should enforce at least one update', async () => {
      const { response } = await validate('PATCH', '/profile', {});

      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST);
      expect(response._getJSONData()).toStrictEqual({
        validationErrors: ['One field has to present to edit profile'],
      });
    });

    it('should strip fields that are not in the schema', async () => {
      const { request, next } = await validate('PATCH', '/profile', {
        bio: 'new bio',
        userId: 'someone-else',
      });

      expect(next).toBeCalled();
      expect(request.body).toStrictEqual({ bio: 'new bio' });
    });
  });

  describe('routes without a body', () => {
    it.each(['/profile', '/preferences', '/pfp/upload'])(
      'should let GET %s through',
      async (path) => {
        const { next } = await validate('GET', path);

        expect(next).toBeCalled();
      },
    );
  });
});
