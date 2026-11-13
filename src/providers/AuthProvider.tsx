/**
 * Holds the logged-in session for the whole app.
 *
 * React note: Context is React's dependency injection. <AuthProvider> sits at the root
 * (like providing a service in AppModule) and any screen calls `useAuth()` to read it
 * (like injecting the service).
 *
 * Storage: in memory for now, so a full app reload logs you out (handy while testing).
 * With the real API, tokens move to expo-secure-store and are refreshed automatically.
 */
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { queryClient } from '@/services/queryClient';
import { logout as logoutRequest } from '@/services/auth';
import { onSessionExpired } from '@/services/session';
import type { AuthSession, User, UserRole } from '@/types';

interface AuthContextValue {
  session: AuthSession | null;
  user: User | null;
  isLoggedIn: boolean;
  /** Logged in but profile setup (Flow 2) not finished yet. */
  needsSetup: boolean;
  /** Intro carousel already seen this session. */
  hasSeenIntro: boolean;
  /** Role picked on the "Choose role" screen, before an account exists. */
  pendingRole: UserRole;
  signIn: (session: AuthSession) => void;
  signOut: () => Promise<void>;
  updateUser: (patch: Partial<User>) => void;
  markIntroSeen: () => void;
  setPendingRole: (role: UserRole) => void;
  /** Signed out because the session expired: Login explains why (global states). */
  sessionExpired: boolean;
  dismissSessionExpired: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [pendingRole, setPendingRole] = useState<UserRole>('volunteer');
  const [sessionExpired, setSessionExpired] = useState(false);

  const signIn = useCallback((s: AuthSession) => {
    setSessionExpired(false);
    setSession(s);
  }, []);

  // Any request answering "session expired" signs the user out (no logout call: the
  // session is already gone). setTimeout: don't clear the cache while it's reporting the error.
  useEffect(
    () =>
      onSessionExpired(() =>
        setTimeout(() => {
          queryClient.clear();
          setSession(null);
          setSessionExpired(true);
        }, 0),
      ),
    [],
  );
  const dismissSessionExpired = useCallback(() => setSessionExpired(false), []);
  const signOut = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      queryClient.clear(); // drop cached data belonging to the previous user
      setSession(null);
    }
  }, []);
  const updateUser = useCallback(
    (patch: Partial<User>) => setSession((s) => (s ? { ...s, user: { ...s.user, ...patch } } : s)),
    [],
  );
  const markIntroSeen = useCallback(() => setHasSeenIntro(true), []);

  // useMemo keeps the same object between renders unless something changed,
  // so screens using useAuth() don't re-render needlessly.
  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoggedIn: !!session,
      needsSetup: !!session && !session.user.onboardingCompleted,
      hasSeenIntro,
      pendingRole,
      signIn,
      signOut,
      updateUser,
      markIntroSeen,
      setPendingRole,
      sessionExpired,
      dismissSessionExpired,
    }),
    [session, hasSeenIntro, pendingRole, signIn, signOut, updateUser, markIntroSeen, sessionExpired, dismissSessionExpired],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
