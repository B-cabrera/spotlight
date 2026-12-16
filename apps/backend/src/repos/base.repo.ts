import { LoggerFactory } from '../../logger';
import { admin } from '../db';
import { genreLookupTable } from '../db/schema';

const LOGGER = LoggerFactory.get('base.repo.ts');

export const getGenresFromLookupTable = async () => {
  try {
    const genresFromLookupTable = await admin
      .select({ genre: genreLookupTable.genre })
      .from(genreLookupTable);

    return genresFromLookupTable.flatMap(({ genre }) => genre ?? []);
  } catch (error) {
    const typedError = error as Error;
    LOGGER.error(`Error getting genres from lookup table: ${typedError.message}`);

    return typedError;
  }
};
