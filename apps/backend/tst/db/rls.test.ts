import { describe, expect, it } from '@jest/globals';
import { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { User } from '@supabase/supabase-js';
import { claimsFromVerifiedToken, createDrizzle, RlsClaims } from '../../src/db/index.ts';

const dialect = new PgDialect();

/** Runs `createDrizzle(...).rls` against a fake client and returns the queries it would send. */
async function queriesSentFor(claims: RlsClaims) {
  const executed: SQL[] = [];
  const fakeTx = { execute: async (query: SQL) => executed.push(query) };
  const fakeClient = {
    transaction: (callback: (tx: typeof fakeTx) => unknown) => callback(fakeTx),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = createDrizzle(claims, { admin: {} as any, client: fakeClient as any });
  await db.rls(async () => undefined);

  return executed.map((query) => {
    const { sql, params } = dialect.sqlToQuery(query);
    return { sql, params };
  });
}

/** An unsigned JWT; fine here because claimsFromVerifiedToken trusts the guard's verification. */
const jwtWith = (payload: object) => {
  const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
};

describe('RLS helper', () => {
  it('should send claims as parameters, never as SQL text', async () => {
    const hostileSub = "x'; drop table users; --";
    const queries = await queriesSentFor({ sub: hostileSub, role: 'service_role' });

    for (const { sql } of queries) {
      expect(sql).not.toContain('drop table');
      expect(sql).not.toContain('service_role');
    }
    expect(queries[0]).toStrictEqual({
      sql: "select set_config('request.jwt.claims', $1, true)",
      params: [JSON.stringify({ sub: hostileSub, role: 'service_role' })],
    });
    expect(queries[1]).toStrictEqual({
      sql: "select set_config('request.jwt.claim.sub', $1, true)",
      params: [hostileSub],
    });
  });

  it('should always switch to the authenticated role, whatever the claims say', async () => {
    const queries = await queriesSentFor({ sub: 'user-123', role: 'service_role' });

    expect(queries[2]).toStrictEqual({ sql: 'set local role authenticated', params: [] });
    expect(queries).toHaveLength(3);
  });

  describe('claimsFromVerifiedToken', () => {
    it('should return the claims of the verified token', () => {
      const accessToken = jwtWith({ sub: 'user-123', role: 'authenticated' });

      expect(
        claimsFromVerifiedToken({ user: { id: 'user-123' } as User, accessToken }),
      ).toStrictEqual({
        sub: 'user-123',
        role: 'authenticated',
      });
    });

    it('should refuse a token that belongs to someone other than the verified user', () => {
      const accessToken = jwtWith({ sub: 'someone-else' });

      expect(() =>
        claimsFromVerifiedToken({ user: { id: 'user-123' } as User, accessToken }),
      ).toThrow('does not belong');
    });
  });
});
