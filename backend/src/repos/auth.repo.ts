import { eq } from 'drizzle-orm';
import { admin } from '../db/index.ts';
import { usersTable } from '../db/schema.ts';
import { LoggerFactory } from '../../logger.ts';

const LOGGER = LoggerFactory.get('auth.repo.ts');

export async function checkIfUserExists(validatedPhoneNumber: string): Promise<boolean | Error> {
  try {
    const existingUser = await admin
      .select({
        dbPhoneNumber: usersTable.phoneNumber,
      })
      .from(usersTable)
      .where(eq(usersTable.phoneNumber, validatedPhoneNumber));

    return existingUser.length > 0;
  } catch (error) {
    const typedError = error as Error;
    LOGGER.error(`Error querying for existing user: ${typedError.message}`);

    return typedError;
  }
}
