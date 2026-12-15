import { describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse } from 'node-mocks-http';
import { StatusCodes } from 'http-status-codes';
import { User } from '@supabase/supabase-js';
import * as userRepo from '../../src/repos/user.repo.ts';
import { SpotlightError } from '../../src/util/SpotlightError.ts';
import {
  completeProfile,
  deleteMyAccount,
  editMyProfile,
  getMyGenrePreferences,
  getMyPfpUploadUrl,
  getMyProfile,
} from '../../src/controllers/me.controller.ts';
import { AuthLocals } from '../../src/middlewares/auth/auth.guard.ts';

const auth: AuthLocals = { user: { id: 'caller-id' } as User, accessToken: 'verified-token' };
const conflict = () =>
  SpotlightError.fromStatusCodeAndMessage(StatusCodes.CONFLICT, 'this is a fake error');

/** A request that tries to name another user in every place it could. */
const requestTargetingSomeoneElse = (body: object = {}) =>
  createRequest({
    params: { id: 'someone-else' },
    headers: { Authorization: 'Bearer some-other-token' },
    body: { ...body, userId: 'someone-else' },
  });
const verifiedResponse = () => createResponse({ locals: { auth } });

describe('MeController', () => {
  it('should only ever act on the verified caller', async () => {
    const getProfileMock = jest.spyOn(userRepo, 'getProfile').mockResolvedValueOnce(conflict());

    await getMyProfile(requestTargetingSomeoneElse(), verifiedResponse(), jest.fn());

    expect(getProfileMock).toBeCalledWith(auth);
  });

  it('should throw when the auth guard did not run', async () => {
    jest.spyOn(userRepo, 'getProfile').mockResolvedValueOnce(conflict());

    await expect(getMyProfile(createRequest(), createResponse(), jest.fn())).rejects.toThrow(
      'guardProtectedRoutes',
    );
  });

  describe('completeProfile', () => {
    it('should return same status and message if custom error was returned', async () => {
      const repoMock = jest.spyOn(userRepo, 'completeUserProfile').mockResolvedValueOnce(conflict());
      const request = createRequest({ body: { username: 'test' } });
      const response = verifiedResponse();

      await completeProfile(request, response, jest.fn());

      expect(repoMock).toBeCalledWith(auth, { username: 'test' });
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      jest
        .spyOn(userRepo, 'completeUserProfile')
        .mockResolvedValueOnce({ signedUrl: 'test', token: 'test', path: 'string' });
      const response = verifiedResponse();

      await completeProfile(createRequest({ body: {} }), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        signedUrl: 'test',
        token: 'test',
        path: 'string',
      });
    });
  });

  describe('getMyProfile', () => {
    it('should return same status and message if custom error was returned', async () => {
      jest.spyOn(userRepo, 'getProfile').mockResolvedValueOnce(conflict());
      const response = verifiedResponse();

      await getMyProfile(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      const profile = {
        userID: 'caller-id',
        username: 'test',
        userBio: null,
        userCity: 'test city',
        supporterCount: 0,
        supportingCount: 0,
        initPosts: [],
        pfpLink: null,
        totalPostCount: 0,
      };
      jest.spyOn(userRepo, 'getProfile').mockResolvedValueOnce(profile);
      const response = verifiedResponse();

      await getMyProfile(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual(profile);
    });
  });

  describe('getMyGenrePreferences', () => {
    it('should return same status and message if custom error was returned', async () => {
      const repoMock = jest.spyOn(userRepo, 'getGenrePreferences').mockResolvedValueOnce(conflict());
      const response = verifiedResponse();

      await getMyGenrePreferences(requestTargetingSomeoneElse(), response, jest.fn());

      expect(repoMock).toBeCalledWith(auth);
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      jest
        .spyOn(userRepo, 'getGenrePreferences')
        .mockResolvedValueOnce([{ genre: 'test', isPreferred: false }]);
      const response = verifiedResponse();

      await getMyGenrePreferences(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual([{ genre: 'test', isPreferred: false }]);
    });
  });

  describe('editMyProfile', () => {
    it('should return same status and message if custom error was returned', async () => {
      const repoMock = jest.spyOn(userRepo, 'editProfile').mockResolvedValueOnce(conflict());
      const response = verifiedResponse();

      await editMyProfile(createRequest({ body: { bio: 'hi' } }), response, jest.fn());

      expect(repoMock).toBeCalledWith(auth, { bio: 'hi' });
      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
      expect(response._getJSONData()).toBe('this is a fake error');
    });

    it('should return 200 if everything went well', async () => {
      jest.spyOn(userRepo, 'editProfile').mockResolvedValueOnce(undefined);
      const response = verifiedResponse();

      await editMyProfile(createRequest({ body: { bio: 'hi' } }), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toBe('Profile updated succesfully.');
    });
  });

  describe('getMyPfpUploadUrl', () => {
    it('should request an upload url for the caller only', async () => {
      const repoMock = jest
        .spyOn(userRepo, 'getSignedUploadUrlPfp')
        .mockResolvedValueOnce({ signedUrl: 'url', token: 'token', path: 'caller-id/pfp/current' });
      const response = verifiedResponse();

      await getMyPfpUploadUrl(requestTargetingSomeoneElse(), response, jest.fn());

      expect(repoMock).toBeCalledWith(auth);
      expect(response.statusCode).toBe(StatusCodes.OK);
      expect(response._getJSONData()).toStrictEqual({
        signedUrl: 'url',
        token: 'token',
        path: 'caller-id/pfp/current',
      });
    });

    it('should return same status and message if custom error was returned', async () => {
      jest.spyOn(userRepo, 'getSignedUploadUrlPfp').mockResolvedValueOnce(conflict());
      const response = verifiedResponse();

      await getMyPfpUploadUrl(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.CONFLICT);
    });
  });

  describe('deleteMyAccount', () => {
    it('should delete the caller only and return 204', async () => {
      const repoMock = jest.spyOn(userRepo, 'deleteAccount').mockResolvedValueOnce(undefined);
      const response = verifiedResponse();

      await deleteMyAccount(requestTargetingSomeoneElse(), response, jest.fn());

      expect(repoMock).toBeCalledWith(auth);
      expect(response.statusCode).toBe(StatusCodes.NO_CONTENT);
      expect(response._getData()).toBe('');
    });

    it('should return 500 if the deletion failed', async () => {
      jest
        .spyOn(userRepo, 'deleteAccount')
        .mockResolvedValueOnce(SpotlightError.fromMessage('Failed to delete account.'));
      const response = verifiedResponse();

      await deleteMyAccount(createRequest(), response, jest.fn());

      expect(response.statusCode).toBe(StatusCodes.INTERNAL_SERVER_ERROR);
      expect(response._getJSONData()).toBe('Failed to delete account.');
    });
  });
});
