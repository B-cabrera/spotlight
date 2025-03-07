import { RequestHandler } from 'express';
import { getGenresFromLookupTable } from '../repos/base.repo';
import { StatusCodes } from 'http-status-codes';

export const getGenres: RequestHandler = async (req, res) => {
  const genres = await getGenresFromLookupTable();

  if (genres instanceof Error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(genres.message);
    return;
  }

  res.json({ genres });
  return;
};
