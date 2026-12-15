import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { Request, Response } from 'express';
import { getGenres } from '../../src/controllers/base.controller.ts';
import * as baseRepo from '../../src/repos/base.repo.ts';
import { StatusCodes } from 'http-status-codes';

describe('get genres', () => {
  let request: MockRequest<Request>;
  let response: MockResponse<Response>;

  beforeEach(() => {
    request = createRequest();
    response = createResponse();
  });

  it('should return genres if db query succeeds', async () => {
    const genres = ['genre1', 'genre2', 'genre3'];
    jest.spyOn(baseRepo, 'getGenresFromLookupTable').mockResolvedValueOnce(genres);
    await getGenres(request, response, () => {});

    expect(response.statusCode).toStrictEqual(StatusCodes.OK);
    expect(response._getJSONData()).toStrictEqual({ genres });
  });

  it('should return error message and 500 if query fails', async () => {
    jest.spyOn(baseRepo, 'getGenresFromLookupTable').mockResolvedValueOnce(new Error('test error'));
    await getGenres(request, response, () => {});

    expect(response.statusCode).toStrictEqual(StatusCodes.INTERNAL_SERVER_ERROR);
    expect(response._getJSONData()).toStrictEqual('test error');
  });
});
