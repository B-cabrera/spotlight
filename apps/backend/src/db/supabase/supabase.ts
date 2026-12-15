import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

// supabase-js is built for apps with a single signed-in user: a client remembers the last session it
// saw (in memory, even with persistSession off) and uses it for later calls. This server handles many
// users at once, so a shared client would act as whoever signed in last. Every request creates its own
// client instead, and no client is ever reused across requests.
const STATELESS_AUTH = {
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false,
};

/** For auth calls: sending/verifying OTPs, refreshing sessions, verifying access tokens. */
export const createAuthClient = () =>
  createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: STATELESS_AUTH });

/**
 * Acts as the given user, so Supabase (e.g. storage policies) sees who is asking.
 * Only pass an access token that `guardProtectedRoutes` has verified.
 */
export const createUserClient = (accessToken: string) =>
  createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: STATELESS_AUTH,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
