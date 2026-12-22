import { eq, ExtractTablesWithRelations, inArray, or, sql } from 'drizzle-orm';
import {
  genreLookupTable,
  snippetsTable,
  songsTable,
  userLikesTable,
  userPreferences,
  userSavesTable,
  usersTable,
  userSupportTable,
} from '../db/schema.ts';
import { SpotlightError } from '../util/SpotlightError.ts';
import { StatusCodes } from 'http-status-codes';
import postgres from 'postgres';
import { LoggerFactory } from '../../logger.ts';
import { createUserClient } from '../db/supabase/supabase.ts';
import { BUCKET_NAME, getProfilePicUploadPath } from '../util/bucket.constants.ts';
import { PgTransaction } from 'drizzle-orm/pg-core';
import { PostgresJsQueryResultHKT } from 'drizzle-orm/postgres-js';
import { admin, createDrizzleSupabaseClient } from '../db/index.ts';
import { CompleteProfileRequest, EditProfileRequest } from '@spotlight/contracts';
import type { AuthLocals } from '../middlewares/auth/auth.guard.ts';

const LOGGER = LoggerFactory.get('user.repo.ts');

// These functions act on the verified caller (`auth`, from guardProtectedRoutes). Database queries
// run under row-level security as that user, and storage calls are made as that user.

export async function completeUserProfile(auth: AuthLocals, values: CompleteProfileRequest) {
  const userId = auth.user.id;
  const { genrePreferences, username, bio, city } = values;

  try {
    // inside the try: Express 4 doesn't catch errors thrown by async handlers
    const db = await createDrizzleSupabaseClient(auth);

    return await db.rls(async (tx) => {
      const existingUsername = await getUsernameFromIdInDbTransaction(userId, tx);

      // if the user already has a username, then their profile has already been completed
      if (existingUsername.username) {
        throw SpotlightError.fromStatusCodeAndMessage(
          StatusCodes.CONFLICT,
          'Profile has already been completed.',
        );
      }

      // adding username, bio, and city to users profile
      const updateResult = await tx
        .update(usersTable)
        .set({
          username,
          bio,
          city,
        })
        .where(eq(usersTable.id, userId))
        .returning({
          username: usersTable.username,
          id: usersTable.id,
          bio: usersTable.bio,
          city: usersTable.city,
        });

      if (updateResult.length === 0 || updateResult[0].username == null) {
        throw SpotlightError.fromStatusCodeAndMessage(
          StatusCodes.INTERNAL_SERVER_ERROR,
          'Failed to save user profile for some reason.',
        );
      }

      await validateAndInsertUserGenrePreferencesInTransaction(tx, genrePreferences, userId);

      // lastly, create pre-signed url so user can upload their profile picture
      const pfpSignedUrlInfo = await generatePresignedProfilePictureUrl(auth);

      if (!pfpSignedUrlInfo)
        throw SpotlightError.fromMessage('Profile completion failed due to storage error.');

      return pfpSignedUrlInfo;
    });
  } catch (error) {
    if (isUniqueViolation(error)) return usernameTakenError();

    if (error instanceof SpotlightError) return error;

    // unexpected error here
    LOGGER.error(`Error completing user profile: ${error}`);

    return SpotlightError.fromMessage((error as Error).message);
  }
}

function isUniqueViolation(error: unknown) {
  return error instanceof postgres.PostgresError && error.code === '23505';
}

function usernameTakenError() {
  return SpotlightError.fromStatusCodeAndMessage(
    StatusCodes.CONFLICT,
    'Username is already in use.',
  );
}

export async function getProfile(auth: AuthLocals) {
  const userId = auth.user.id;

  try {
    const db = await createDrizzleSupabaseClient(auth);
    const storage = createUserClient(auth.accessToken).storage;

    return await db.rls(async (tx) => {
      const [profile] = await tx
        .select({
          userId: usersTable.id,
          username: usersTable.username,
          userBio: usersTable.bio,
          userCity: usersTable.city,
          supporterCount: tx.$count(userSupportTable, eq(userSupportTable.supportee, userId)),
          supportingCount: tx.$count(userSupportTable, eq(userSupportTable.supporter, userId)),
          totalPostCount: tx.$count(snippetsTable, eq(snippetsTable.artistId, userId)),
        })
        .from(usersTable)
        .where(eq(usersTable.id, userId));

      if (!profile) {
        throw SpotlightError.fromStatusCodeAndMessage(
          StatusCodes.NOT_FOUND,
          'User does not exist.',
        );
      }

      const posts = await tx
        .select()
        .from(snippetsTable)
        .where(eq(snippetsTable.artistId, userId))
        .limit(10);

      const pfpPath = getProfilePicUploadPath(userId);
      const { data: pfpInfo } = await storage.from(BUCKET_NAME).info(pfpPath);

      let pfpLink: string | null = null;

      if (pfpInfo) {
        // the path never changes, so the version tells image caches a new picture was uploaded
        const { publicUrl } = storage.from(BUCKET_NAME).getPublicUrl(pfpPath).data;
        pfpLink = `${publicUrl}?v=${pfpInfo.version}`;
      }

      return {
        ...profile,
        initPosts: posts.map((post) => ({
          ...post,
          submittedTimestamp: post.submittedTimestamp?.toISOString() ?? null,
          spotlightedTimestamp: post.spotlightedTimestamp?.toISOString() ?? null,
        })),
        pfpLink,
      };
    });
  } catch (error) {
    if (error instanceof SpotlightError) return error;

    LOGGER.error(`Error getting profile: ${error}`);
    return SpotlightError.fromMessage('Failed to load profile.');
  }
}

export async function getGenrePreferences(auth: AuthLocals) {
  const userId = auth.user.id;

  try {
    const db = await createDrizzleSupabaseClient(auth);

    return await db.rls(async (tx) => {
      const genrePreferences = await tx
        .select()
        .from(userPreferences)
        .leftJoin(genreLookupTable, eq(userPreferences.genrePreference, genreLookupTable.id))
        .where(eq(userPreferences.userId, userId));

      const allGenres = await tx.select().from(genreLookupTable);

      return allGenres.flatMap((genre) => {
        if (genre.genre === null) return [];

        const userPreferred = genrePreferences.some(
          (userPreferredGenre) => userPreferredGenre.user_preferences.genrePreference === genre.id,
        );

        return [{ genre: genre.genre, isPreferred: userPreferred }];
      });
    });
  } catch (error) {
    return SpotlightError.fromMessage((error as Error).message);
  }
}

export async function editProfile(auth: AuthLocals, values: EditProfileRequest) {
  const userId = auth.user.id;

  try {
    const db = await createDrizzleSupabaseClient(auth);

    await db.rls(async (tx) => {
      // throws 404 if the caller has no users row, so an edit can't "succeed" without changing anything.
      // Also stands in for the select that worked around the flaky update "cold start" bug
      // (still getting non updates TODO: figure out why...)
      await getUsernameFromIdInDbTransaction(userId, tx);

      if (values.username !== undefined || values.bio !== undefined) {
        await tx
          .update(usersTable)
          .set({
            username: values.username,
            bio: values.bio,
          })
          .where(eq(usersTable.id, userId))
          .returning({
            username: usersTable.username,
            bio: usersTable.bio,
          });
      }

      if (values.genrePreferences !== undefined) {
        // remove their prev preferences
        await tx.delete(userPreferences).where(eq(userPreferences.userId, userId));

        await validateAndInsertUserGenrePreferencesInTransaction(
          tx,
          values.genrePreferences,
          userId,
        );
      }
    });
  } catch (error) {
    if (isUniqueViolation(error)) return usernameTakenError();

    if (error instanceof SpotlightError) return error;

    return SpotlightError.fromMessage((error as Error).message);
  }
}

export async function getSignedUploadUrlPfp(auth: AuthLocals) {
  const result = await generatePresignedProfilePictureUrl(auth);

  if (result == null) {
    return SpotlightError.fromMessage('Failed to generate pfp upload url.');
  }

  return result;
}

export async function deleteAccount(auth: AuthLocals) {
  const userId = auth.user.id;

  try {
    const { error: storageError } = await createUserClient(auth.accessToken)
      .storage.from(BUCKET_NAME)
      .remove([getProfilePicUploadPath(userId)]);

    if (storageError) LOGGER.error(`Error removing profile picture of ${userId}:`, storageError);

    // admin bypasses RLS, needed to delete other users' rows and auth.users
    await admin.transaction(async (tx) => {
      const ownSongIds = tx
        .select({ id: songsTable.id })
        .from(songsTable)
        .where(eq(songsTable.artistId, userId));

      const snippetIdsToDelete = (
        await tx
          .select({ id: snippetsTable.id })
          .from(snippetsTable)
          .where(or(eq(snippetsTable.artistId, userId), inArray(snippetsTable.songId, ownSongIds)))
      ).map(({ id }) => id);

      await tx
        .delete(userLikesTable)
        .where(
          or(
            eq(userLikesTable.liker, userId),
            eq(userLikesTable.likee, userId),
            inArray(userLikesTable.snippetId, snippetIdsToDelete),
          ),
        );
      await tx
        .delete(userSavesTable)
        .where(
          or(
            eq(userSavesTable.saverId, userId),
            inArray(userSavesTable.snippetId, snippetIdsToDelete),
          ),
        );
      await tx.delete(snippetsTable).where(inArray(snippetsTable.id, snippetIdsToDelete));
      await tx.delete(songsTable).where(eq(songsTable.artistId, userId));
      await tx
        .delete(userSupportTable)
        .where(or(eq(userSupportTable.supporter, userId), eq(userSupportTable.supportee, userId)));
      await tx.delete(userPreferences).where(eq(userPreferences.userId, userId));
      await tx.delete(usersTable).where(eq(usersTable.id, userId));
      await tx.execute(sql`delete from auth.users where id = ${userId}`);
    });
  } catch (error) {
    LOGGER.error(`Error deleting account of ${userId}:`, error);
    return SpotlightError.fromMessage('Failed to delete account.');
  }
}

/** Upload URL for the caller's own picture; the path always comes from the verified user id. */
async function generatePresignedProfilePictureUrl(auth: AuthLocals) {
  const { data, error } = await createUserClient(auth.accessToken)
    .storage.from(BUCKET_NAME)
    .createSignedUploadUrl(getProfilePicUploadPath(auth.user.id), { upsert: true });

  if (error) {
    LOGGER.error(`Error generating pre-signed url for profile picture upload:`, error);
    return null;
  }

  return data;
}

/**
 * This function is for use in transactions only, so it will throw an error if the user does not exists.
 *
 * If the user does exist, it will return an object with the users username
 *
 * @param id userId
 * @param transactionClient client taken from `db.transaction`
 */
async function getUsernameFromIdInDbTransaction(
  id: string,
  transactionClient: PgTransaction<
    PostgresJsQueryResultHKT,
    Record<string, never>,
    ExtractTablesWithRelations<Record<string, never>>
  >,
) {
  const [existingUser] = await transactionClient
    .select({ username: usersTable.username })
    .from(usersTable)
    .where(eq(usersTable.id, id));

  // profile here will be undefined if they didn't exist
  if (!existingUser) {
    throw SpotlightError.fromStatusCodeAndMessage(StatusCodes.NOT_FOUND, 'User does not exist.');
  }

  return existingUser;
}

/**
 *
 * This function is for use in transactions only, so it will openly throw an error if the queries fail.
 *
 * Does a db lookup for the users preferred genres, and throws an error with the unmatching genres if they exist.
 * If all genres are valid, writes them to the user preferences table.
 *
 * @param transactionClient client taken from `db.transaction`
 * @param genrePreferences list of genre names that the user prefers
 * @param userId the user's id
 */
async function validateAndInsertUserGenrePreferencesInTransaction(
  transactionClient: PgTransaction<
    PostgresJsQueryResultHKT,
    Record<string, never>,
    ExtractTablesWithRelations<Record<string, never>>
  >,
  genrePreferences: string[],
  userId: string,
) {
  // performing db lookup with the genres from the request
  const genreLookupResult = await transactionClient
    .select()
    .from(genreLookupTable)
    .where(inArray(genreLookupTable.genre, genrePreferences));
  const genresFromLookupTable = new Set(genreLookupResult.map((genre) => genre.genre)); // using for constant lookup

  // checking if any of them got "rejected" aka they weren't a valid lookup in our table
  if (genresFromLookupTable.size !== genrePreferences.length) {
    const unsupportedGenres = genrePreferences.filter((preferredGenre) => {
      return !genresFromLookupTable.has(preferredGenre);
    });

    throw SpotlightError.fromStatusCodeAndMessage(
      StatusCodes.BAD_REQUEST,
      `Genre(s): ${unsupportedGenres.join(', ')} ${unsupportedGenres.length === 1 ? "isn't" : "aren't"} currently supported`,
    );
  }

  // now we can update the preferences table with the valid genres
  await transactionClient.insert(userPreferences).values(
    genreLookupResult.map((genre) => {
      return { userId, genrePreference: genre.id };
    }),
  );
}
