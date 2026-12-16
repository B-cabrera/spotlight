import { getGenresFromLookupTable } from '../repos/base.repo';
import { StatusCodes } from 'http-status-codes';
import { GenresResponse } from '@spotlight/contracts';
import { ApiHandler } from './ApiHandler';

export const getGenres: ApiHandler<GenresResponse> = async (req, res) => {
  const genres = await getGenresFromLookupTable();

  if (genres instanceof Error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(genres.message);
    return;
  }

  res.json({ genres });
};
