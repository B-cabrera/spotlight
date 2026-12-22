import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { clearTokens, retrieveToken } from '../fetcher/tokenService';
import { setSessionExpiredHandler } from '../fetcher/fetcher';
import { logout } from '../fetcher/fetches';

/** `needsProfile`: signed in, but signup stopped before a username was saved. */
export type AuthStatus = 'loading' | 'signedOut' | 'needsProfile' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  /** Call once a verified session's tokens are saved and the profile is set up. */
  signIn: () => void;
  /** Call for a verified session whose profile isn't set up yet. */
  startProfileSetup: () => void;
  /** Revokes the session on the server (best effort), then signs out on this device. */
  signOut: () => Promise<void>;
  /** Signs out on this device only, for when the server session is already gone. */
  endSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** The single owner of "is someone signed in". Screens and route guards read it with useAuth(). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');

  /** Forget the session on this device, including cached data, so the next user never sees it. */
  const endSession = useCallback(async () => {
    await clearTokens();
    queryClient.clear();
    setStatus('signedOut');
  }, [queryClient]);

  useEffect(() => {
    // a stored refresh token means there is a session to resume; if the access token has
    // expired, the first request refreshes it
    retrieveToken('refresh').then((token) => setStatus(token ? 'signedIn' : 'signedOut'));

    // the request client calls this when a refresh fails for good (the session was revoked or expired)
    setSessionExpiredHandler(() => void endSession());
    return () => setSessionExpiredHandler(null);
  }, [endSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      signIn: () => setStatus('signedIn'),
      startProfileSetup: () => setStatus('needsProfile'),
      signOut: async () => {
        try {
          await logout();
        } catch {
          // the server session may already be gone; this device still signs out
        }
        await endSession();
      },
      endSession,
    }),
    [status, endSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth() must be used inside <AuthProvider>');
  return auth;
}
