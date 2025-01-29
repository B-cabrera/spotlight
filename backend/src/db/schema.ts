import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  serial,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const usersTable = pgTable('users', {
  id: uuid().defaultRandom().primaryKey(),
  phoneNumber: varchar({ length: 15 }).unique(),
  username: varchar({ length: 30 }).unique(),
  city: varchar({ length: 30 }),
  bio: varchar({ length: 100 }),
  profilePictureLink: varchar({ length: 255 }),
});

export const userPreferences = pgTable(
  'user_preferences',
  {
    userId: uuid().references(() => usersTable.id),
    genrePreference: integer().references(() => genreLookupTable.id),
  },
  ({ userId, genrePreference }) => [primaryKey({ columns: [userId, genrePreference] })],
);

export const genreLookupTable = pgTable('genre_lookup', {
  id: serial().primaryKey().unique(),
  genre: varchar({ length: 30 }).unique(),
});

export const userLikesTable = pgTable('user_likes', {
  likee: uuid().references(() => usersTable.id),
  liker: uuid().references(() => usersTable.id),
  snippetId: integer().references(() => snippetsTable.id),
});

export const userSupportTable = pgTable('user_support', {
  supporter: uuid().references(() => usersTable.id),
  supportee: uuid().references(() => usersTable.id),
});

export const snippetsTable = pgTable('snippets', {
  id: serial().primaryKey().unique(),
  songId: integer().references(() => songsTable.id),
  artistId: uuid().references(() => usersTable.id),
  genre: integer().references(() => genreLookupTable.id),
  submittedForSpotlight: boolean(),
  submittedTimestamp: timestamp().defaultNow(),
  spotlightedTimestamp: timestamp(),
});

export const songsTable = pgTable('songs', {
  id: serial().primaryKey().unique(),
  title: varchar({ length: 100 }),
  artistId: uuid().references(() => usersTable.id),
  genre: integer().references(() => genreLookupTable.id),
});

export const userSavesTable = pgTable('user_saves', {
  saverId: uuid().references(() => usersTable.id),
  snippetId: integer().references(() => snippetsTable.id),
});
