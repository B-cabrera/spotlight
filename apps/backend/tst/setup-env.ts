// Unit tests mock all I/O. These placeholders let modules load without a .env, and because
// dotenv never overrides variables that are already set, tests can't reach the real database.
process.env.DATABASE_URL = 'postgres://test:test@127.0.0.1:1/test';
process.env.SUPABASE_URL = 'http://127.0.0.1:1';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';
