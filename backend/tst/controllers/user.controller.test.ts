import { describe, expect, it, jest } from '@jest/globals';
import * as userRepo from '../../src/repos/user.repo.ts';
import { SpotlightError } from '../../src/util/SpotlightError.ts';
import { StatusCodes } from 'http-status-codes';
import {
  completeProfile,
  editUserProfile,
  getUserGenrePreferences,
  getUserProfile,
} from '../../src/controllers/user.controller.ts';
import { createRequest, createResponse } from 'node-mocks-http';

describe('UserController', () => {
  describe('completeProfile', () => {
    it('should return same status and message if custom error was returned', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'completeUserProfile')
        .mockResolvedValueOnce(
          SpotlightError.fromStatusCodeAndMessage(StatusCodes.CONFLICT, 'this is a fake error'),
        );

      const request = createRequest({
        body: {
          test: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await completeProfile(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', { test: 'test body' }, 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'completeUserProfile')
        .mockResolvedValueOnce({ signedUrl: 'test', token: 'test', path: 'string' });

      const request = createRequest({
        body: {
          test: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await completeProfile(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', { test: 'test body' }, 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        signedUrl: 'test',
        token: 'test',
        path: 'string',
      });
    });
  });

  describe('getUserProfile', () => {
    it('should return same status and message if custom error was returned', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'getProfile')
        .mockResolvedValueOnce(
          SpotlightError.fromStatusCodeAndMessage(StatusCodes.CONFLICT, 'this is a fake error'),
        );

      const request = createRequest({
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await getUserProfile(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      const userRepoMock = jest.spyOn(userRepo, 'getProfile').mockResolvedValueOnce({
        userID: '123',
        username: 'test',
        userBio: null,
        userCity: 'test city',
        supporterCount: 0,
        supportingCount: 0,
        initPosts: [],
        pfpLink: null,
        totalPostCount: 0,
      });

      const request = createRequest({
        body: {
          test: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await getUserProfile(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        userID: '123',
        username: 'test',
        userBio: null,
        userCity: 'test city',
        supporterCount: 0,
        supportingCount: 0,
        initPosts: [],
        pfpLink: null,
        totalPostCount: 0,
      });
    });
  });

  describe('getUserGenrePreferences', () => {
    it('should return same status and message if custom error was returned', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'getGenrePreferences')
        .mockResolvedValueOnce(
          SpotlightError.fromStatusCodeAndMessage(StatusCodes.CONFLICT, 'this is a fake error'),
        );

      const request = createRequest({
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await getUserGenrePreferences(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'getGenrePreferences')
        .mockResolvedValueOnce([{ genre: 'test', isPreferred: false }]);

      const request = createRequest({
        body: {
          test: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await getUserGenrePreferences(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual([{ genre: 'test', isPreferred: false }]);
    });
  });

  describe('editUserProfile', () => {
    it('should return same status and message if custom error was returned', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'editProfile')
        .mockResolvedValueOnce(
          SpotlightError.fromStatusCodeAndMessage(StatusCodes.CONFLICT, 'this is a fake error'),
        );

      const request = createRequest({
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
        body: {},
      });
      const response = createResponse();

      await editUserProfile(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test-access-token', {});
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      const userRepoMock = jest.spyOn(userRepo, 'editProfile').mockResolvedValueOnce(undefined);

      const request = createRequest({
        body: {
          test: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await editUserProfile(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test-access-token', { test: 'test body' });
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual('Profile updated succesfully.');
    });
  });
});
