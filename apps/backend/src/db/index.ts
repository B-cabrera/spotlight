import { config } from 'dotenv';
import { sql } from 'drizzle-orm';
import { PgDatabase } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import type { AuthLocals } from '../middlewares/auth/auth.guard.ts';

/** The claims RLS policies read through `auth.uid()` / `auth.jwt()`. */
export type RlsClaims = JwtPayload & { sub: string; role?: string };

config({ path: '../../.env' });

export const admin = drizzle({
  client: postgres(process.env.DATABASE_URL || '', { prepare: false }),
});
const rlsClient = drizzle({ client: postgres(process.env.DATABASE_URL || '', { prepare: false }) });

/**
 * Runs queries as the given user so Postgres row-level security applies, the same way Supabase's
 * own API does: the JWT claims go in `request.jwt.claims`, and the role becomes `authenticated`.
 *
 * Claims are always sent as query parameters ($1), never pasted into the SQL text, so nothing in
 * them can change the query. The role is fixed in code. All three settings are transaction-local,
 * so Postgres discards them when the transaction ends, even if it fails.
 */
export function createDrizzle(
  claims: RlsClaims,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { admin, client }: { admin: PgDatabase<any>; client: PgDatabase<any> },
) {
  return {
    admin,
    rls: (async (transaction, ...rest) => {
      return await client.transaction(
        async (tx) => {
          // one statement per execute: parameterized queries can't contain several statements
          await tx.execute(
            sql`select set_config('request.jwt.claims', ${JSON.stringify(claims)}, true)`,
          );
          await tx.execute(sql`select set_config('request.jwt.claim.sub', ${claims.sub}, true)`);
          await tx.execute(sql`set local role authenticated`);

          return await transaction(tx);
        },
        ...rest,
      );
    }) as typeof client.transaction,
  };
}

/**
 * The claims of a token that `guardProtectedRoutes` already verified with Supabase. Decoding is only
 * safe because of that verification; never decode a token straight from a request.
 */
export function claimsFromVerifiedToken({ user, accessToken }: AuthLocals): RlsClaims {
  const claims = jwtDecode<RlsClaims>(accessToken);

  if (claims.sub !== user.id) {
    throw new Error('Access token does not belong to the verified user');
  }

  return claims;
}

export async function createDrizzleSupabaseClient(auth: AuthLocals) {
  return createDrizzle(claimsFromVerifiedToken(auth), { admin, client: rlsClient });
}
