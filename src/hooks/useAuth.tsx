import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, UserRole, HomeownerRow, ProRow } from '@/lib/supabase';

type AuthState = {
  session: Session | null;
  loading: boolean;
  authenticated: boolean;
  role: UserRole | null;
  profileComplete: boolean;
  homeownerRow: HomeownerRow | null;
  proRow: ProRow | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

/**
 * Role comes straight from `session.user.app_metadata.role` — set once,
 * server-side, by the signup trigger (see lib/supabase.ts). It's never
 * user-editable and needs no DB query, so it's available the instant a
 * session exists. We only hit the DB once, for the ONE table that
 * matches the known role, to get `profile_complete` + the rest of the
 * row's fields.
 */
function getRoleFromSession(session: Session | null): UserRole | null {
  const role = session?.user?.app_metadata?.role;
  return role === 'homeowner' || role === 'pro' ? role : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [homeownerRow, setHomeownerRow] = useState<HomeownerRow | null>(null);
  const [proRow, setProRow] = useState<ProRow | null>(null);
  const [loading, setLoading] = useState(true);

  const role = getRoleFromSession(session);

  const fetchRow = async (userId: string, forRole: UserRole) => {
    const table = forRole === 'pro' ? 'pros' : 'homeowners';
    const { data, error } = await supabase.from(table).select('*').eq('id', userId).maybeSingle();

    if (error) {
      console.error(`fetch ${table} error:`, error.message);
      return;
    }

    if (forRole === 'pro') {
      setProRow(data as ProRow | null);
      setHomeownerRow(null);
    } else {
      setHomeownerRow(data as HomeownerRow | null);
      setProRow(null);
    }
  };

  const refreshProfile = async () => {
    if (session?.user?.id && role) {
      await fetchRow(session.user.id, role);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      const initialRole = getRoleFromSession(session);
      if (session?.user?.id && initialRole) {
        await fetchRow(session.user.id, initialRole);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      const newRole = getRoleFromSession(newSession);
      if (newSession?.user?.id && newRole) {
        await fetchRow(newSession.user.id, newRole);
      } else {
        setHomeownerRow(null);
        setProRow(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setHomeownerRow(null);
    setProRow(null);
  };

  const currentRow = role === 'pro' ? proRow : homeownerRow;

  const value: AuthState = {
    session,
    loading,
    authenticated: !!session,
    role,
    profileComplete: !!currentRow?.profile_complete,
    homeownerRow,
    proRow,
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}