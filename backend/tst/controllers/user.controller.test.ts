import { describe, expect, it, jest } from '@jest/globals';
import * as userRepo from '../../src/repos/user.repo.ts';
import { SpotlightError } from '../../src/util/SpotlightError.ts';
import { StatusCodes } from 'http-status-codes';
import { completeProfile, confirmPfpUpload } from '../../src/controllers/user.controller.ts';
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

  describe('confirmPfpUpload', () => {
    it('should return same status and message if custom error was returned', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'confirmProfilePictureUpload')
        .mockResolvedValueOnce(
          SpotlightError.fromStatusCodeAndMessage(StatusCodes.CONFLICT, 'this is a fake error'),
        );

      const request = createRequest({
        body: {
          fileKey: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await confirmPfpUpload(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test body', 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      const userRepoMock = jest
        .spyOn(userRepo, 'confirmProfilePictureUpload')
        .mockResolvedValueOnce(true);

      const request = createRequest({
        body: {
          fileKey: 'test body',
        },
        params: {
          id: 'test-id',
        },
        headers: {
          'Spotlight-Access': 'test-access-token',
        },
      });
      const response = createResponse();

      await confirmPfpUpload(request, response, jest.fn());

      expect(userRepoMock).toBeCalledWith('test-id', 'test body', 'test-access-token');
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        message: 'Profile picture upload confirmed',
      });
    });
  });
});
