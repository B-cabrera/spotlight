import { config } from 'dotenv';
import { sql } from 'drizzle-orm';
import { PgDatabase } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { jwtDecode, JwtPayload } from 'jwt-decode';

type SupabaseToken = {
  iss?: string;
  sub?: string;
  aud?: string[] | string;
  exp?: number;
  nbf?: number;
  iat?: number;
  jti?: string;
  role?: string;
};
config({ path: '../../.env' });

export const admin = drizzle({
  client: postgres(process.env.DATABASE_URL || '', { prepare: false }),
});
const rlsClient = drizzle({ client: postgres(process.env.DATABASE_URL || '', { prepare: false }) });

function createDrizzle(
  token: SupabaseToken,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { admin, client }: { admin: PgDatabase<any>; client: PgDatabase<any> },
) {
  return {
    admin,
    rls: (async (transaction, ...rest) => {
      return await client.transaction(
        async (tx) => {
          try {
            await tx.execute(sql`
            -- auth.jwt()
            select set_config('request.jwt.claims', '${sql.raw(JSON.stringify(token))}', TRUE);
            -- auth.uid()
            select set_config('request.jwt.claim.sub', '${sql.raw(token.sub ?? '')}', TRUE);												
            -- set local role
            set local role ${sql.raw(token.role ?? 'anon')};
            `);
            return await transaction(tx);
          } finally {
            await tx.execute(sql`
              -- reset
              select set_config('request.jwt.claims', NULL, TRUE);
              select set_config('request.jwt.claim.sub', NULL, TRUE);
              reset role;
              `);
          }
        },
        ...rest,
      );
    }) as typeof client.transaction,
  };
}

function decode(accessToken: string) {
  try {
    return jwtDecode<JwtPayload & { role: string }>(accessToken);
  } catch {
    return { role: 'anon' } as JwtPayload & { role: string };
  }
}

export async function createDrizzleSupabaseClient(accessToken: string) {
  return createDrizzle(decode(accessToken ?? ''), { admin, client: rlsClient });
}
