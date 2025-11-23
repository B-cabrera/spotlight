import { and, eq, not, sql } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgPolicy,
  pgSchema,
  pgTable,
  primaryKey,
  serial,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { authenticatedRole, authUid, supabaseAuthAdminRole } from 'drizzle-orm/supabase';

const supabaseAuthSchema = pgSchema('auth');
const authUsersTable = supabaseAuthSchema.table('users', {
  id: uuid('id').primaryKey(),
});

export const usersTable = pgTable(
  'users',
  {
    id: uuid()
      .defaultRandom()
      .primaryKey()
      .references(() => authUsersTable.id),
    phoneNumber: varchar({ length: 15 }).unique(),
    username: varchar({ length: 30 }).unique(),
    city: varchar({ length: 30 }),
    bio: varchar({ length: 100 }),
  },
  (table) => [
    pgPolicy('Users can view other users profiles', {
      to: authenticatedRole,
      for: 'select',
      using: sql`true`,
    }),
    pgPolicy('Users can only edit their own profile', {
      to: authenticatedRole,
      for: 'update',
      using: eq(authUid, table.id),
      withCheck: eq(authUid, table.id),
    }),
    pgPolicy('Auth Admin can create user rows', {
      to: supabaseAuthAdminRole,
      for: 'insert',
      withCheck: sql`true`,
    }),
  ],
);

export const userPreferences = pgTable(
  'user_preferences',
  {
    userId: uuid().references(() => usersTable.id),
    genrePreference: integer().references(() => genreLookupTable.id),
  },
  ({ userId, genrePreference }) => [
    primaryKey({ columns: [userId, genrePreference] }),
    pgPolicy('Users can create their own preferences', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: eq(authUid, userId),
    }),
    pgPolicy('Users can only view their own preferences', {
      to: authenticatedRole,
      for: 'select',
      using: eq(authUid, userId),
    }),
    pgPolicy('Users can only edit their own preferences', {
      to: authenticatedRole,
      for: 'update',
      using: eq(authUid, userId),
      withCheck: eq(authUid, userId),
    }),
    pgPolicy('Users can delete their preferences (before inserting to update)', {
      to: authenticatedRole,
      for: 'delete',
      using: eq(authUid, userId),
    }),
  ],
);

export const genreLookupTable = pgTable(
  'genre_lookup',
  {
    id: serial().primaryKey().unique(),
    genre: varchar({ length: 30 }).unique(),
  },
  () => [
    pgPolicy('Every authenticated user can view the supported genres.', {
      to: authenticatedRole,
      for: 'select',
      using: sql`true`,
    }),
  ],
);

export const userLikesTable = pgTable(
  'user_likes',
  {
    likee: uuid().references(() => usersTable.id),
    liker: uuid().references(() => usersTable.id),
    snippetId: integer().references(() => snippetsTable.id),
  },
  (table) => [
    primaryKey({ columns: [table.likee, table.snippetId] }),
    pgPolicy('Users can like other users snippets', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: eq(authUid, table.liker),
    }),
    pgPolicy('Users can unlike snippets that they have liked', {
      to: authenticatedRole,
      for: 'delete',
      using: eq(authUid, table.liker),
    }),
    pgPolicy('Likee must be the owner of the snippet', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: eq(
        table.likee,
        sql`(SELECT "artistId" FROM "snippets" WHERE "artistId" = ${table.likee})`,
      ),
    }),
  ],
);

export const userSupportTable = pgTable(
  'user_support',
  {
    supporter: uuid().references(() => usersTable.id),
    supportee: uuid().references(() => usersTable.id),
  },
  (table) => [
    pgPolicy('Users can support other users', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: eq(authUid, table.supporter),
    }),
    pgPolicy('Users can unsupport other users', {
      to: authenticatedRole,
      for: 'delete',
      using: eq(authUid, table.supporter),
    }),
    pgPolicy('Users can view who supports them', {
      to: authenticatedRole,
      for: 'select',
      using: eq(authUid, table.supportee),
    }),
    pgPolicy('Users can view who they support', {
      to: authenticatedRole,
      for: 'select',
      using: eq(authUid, table.supporter),
    }),
  ],
);

export const snippetsTable = pgTable(
  'snippets',
  {
    id: serial().primaryKey().unique(),
    songId: integer().references(() => songsTable.id),
    artistId: uuid().references(() => usersTable.id),
    caption: varchar({ length: 150 }),
    genre: integer().references(() => genreLookupTable.id),
    submittedTimestamp: timestamp().defaultNow(),
    spotlightedTimestamp: timestamp(),
  },
  (table) => [
    pgPolicy('Users can post their own snippets', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: eq(authUid, table.artistId),
    }),
    pgPolicy('Users can delete their own snippets', {
      to: authenticatedRole,
      for: 'delete',
      using: eq(authUid, table.artistId),
    }),
  ],
);

export const songsTable = pgTable(
  'songs',
  {
    id: serial().primaryKey().unique(),
    title: varchar({ length: 100 }),
    artistId: uuid().references(() => usersTable.id),
    genre: integer().references(() => genreLookupTable.id),
  },
  (table) => [
    pgPolicy('Users can create their own songs', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: eq(authUid, table.artistId),
    }),
    pgPolicy('Users can delete their own songs', {
      to: authenticatedRole,
      for: 'delete',
      using: eq(authUid, table.artistId),
    }),
  ],
);

export const userSavesTable = pgTable(
  'user_saves',
  {
    saverId: uuid().references(() => usersTable.id),
    snippetId: integer().references(() => snippetsTable.id),
  },
  (table) => [
    primaryKey({ columns: [table.saverId, table.snippetId] }),
    pgPolicy('Users can save other snippets', {
      to: authenticatedRole,
      for: 'insert',
      withCheck: and(
        eq(authUid, table.saverId),
        not(
          eq(authUid, sql`(SELECT "artistId" FROM "snippets" WHERE "artistId" = ${table.saverId})`),
        ),
      ),
    }),
    pgPolicy('Users can un-save their saved snippets', {
      to: authenticatedRole,
      for: 'delete',
      using: eq(authUid, table.saverId),
    }),
  ],
);
