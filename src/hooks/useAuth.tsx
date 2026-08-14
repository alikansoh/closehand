import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from 'react';

import type { Session } from '@supabase/supabase-js';

import {
  supabase,
  UserRole,
  ProfileRow,
  ProRow,
  CustomerRow,
} from '@/lib/supabase';

type AuthState = {
  session: Session | null;
  loading: boolean;
  profileLoading: boolean;
  authenticated: boolean;
  role: UserRole | null;

  profile: ProfileRow | null;
  proRow: ProRow | null;
  customerRow: CustomerRow | null;

  profileComplete: boolean;

  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(
  undefined
);

function getRoleFromSession(
  session: Session | null
): UserRole | null {
  /*
   * We first check app_metadata.
   *
   * If your existing signup stores the role in user_metadata
   * instead, we also support that as a fallback.
   */
  const appRole = session?.user?.app_metadata?.role;

  if (appRole === 'pro' || appRole === 'customer') {
    return appRole;
  }

  const userRole = session?.user?.user_metadata?.role;

  if (userRole === 'pro' || userRole === 'customer') {
    return userRole;
  }

  return null;
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] =
    useState<Session | null>(null);

  const [profile, setProfile] =
    useState<ProfileRow | null>(null);

  const [proRow, setProRow] =
    useState<ProRow | null>(null);

  const [customerRow, setCustomerRow] =
    useState<CustomerRow | null>(null);

  /*
   * General authentication loading.
   */
  const [loading, setLoading] = useState(true);

  /*
   * IMPORTANT:
   *
   * This stays true while profiles/customers/pros are being
   * fetched.
   *
   * RoutingGate uses this to prevent the setup screen from
   * flashing for a moment after login.
   */
  const [profileLoading, setProfileLoading] =
    useState(true);

  const role = getRoleFromSession(session);

  /**
   * ============================================================
   * FETCH PROFILE
   * ============================================================
   */

  const fetchProfile = useCallback(
    async (
      userId: string,
      userRole: UserRole
    ) => {
      setProfileLoading(true);

      try {
        /*
         * --------------------------------------------------------
         * Common profile
         * --------------------------------------------------------
         */

        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (profileError) {
          console.error(
            'fetch profiles error:',
            profileError.message
          );

          setProfile(null);
          setProRow(null);
          setCustomerRow(null);

          return;
        }

        setProfile(
          profileData as ProfileRow | null
        );

        /*
         * --------------------------------------------------------
         * Professional
         * --------------------------------------------------------
         */

        if (userRole === 'pro') {
          const {
            data,
            error,
          } = await supabase
            .from('pros')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

          if (error) {
            console.error(
              'fetch pros error:',
              error.message
            );

            setProRow(null);
            return;
          }

          setProRow(
            data as ProRow | null
          );

          setCustomerRow(null);

          return;
        }

        /*
         * --------------------------------------------------------
         * Customer
         * --------------------------------------------------------
         */

        if (userRole === 'customer') {
          const {
            data,
            error,
          } = await supabase
            .from('customers')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

          if (error) {
            console.error(
              'fetch customers error:',
              error.message
            );

            setCustomerRow(null);
            return;
          }

          setCustomerRow(
            data as CustomerRow | null
          );

          setProRow(null);

          return;
        }
      } catch (error) {
        console.error(
          'fetchProfile unexpected error:',
          error
        );

        setProfile(null);
        setProRow(null);
        setCustomerRow(null);
      } finally {
        /*
         * This is the important part.
         *
         * RoutingGate is now allowed to make a routing
         * decision only after this becomes false.
         */
        setProfileLoading(false);
      }
    },
    []
  );

  /**
   * ============================================================
   * REFRESH PROFILE
   * ============================================================
   */

  const refreshProfile = useCallback(
    async () => {
      if (!session?.user?.id || !role) {
        return;
      }

      await fetchProfile(
        session.user.id,
        role
      );
    },
    [
      session,
      role,
      fetchProfile,
    ]
  );

  /**
   * ============================================================
   * LOAD INITIAL SESSION
   * ============================================================
   */

  useEffect(() => {
    let mounted = true;

    const loadSession = async () => {
      try {
        const {
          data: {
            session: currentSession,
          },
        } = await supabase.auth.getSession();

        if (!mounted) {
          return;
        }

        setSession(currentSession);

        const initialRole =
          getRoleFromSession(
            currentSession
          );

        if (
          currentSession?.user?.id &&
          initialRole
        ) {
          await fetchProfile(
            currentSession.user.id,
            initialRole
          );
        } else {
          /*
           * There is no authenticated user/profile to load.
           */
          setProfile(null);
          setProRow(null);
          setCustomerRow(null);
          setProfileLoading(false);
        }
      } catch (error) {
        console.error(
          'loadSession error:',
          error
        );

        if (mounted) {
          setProfile(null);
          setProRow(null);
          setCustomerRow(null);
          setProfileLoading(false);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadSession();

    /**
     * ==========================================================
     * AUTH STATE LISTENER
     * ==========================================================
     */

    const {
      data: {
        subscription,
      },
    } =
      supabase.auth.onAuthStateChange(
        async (
          _event,
          newSession
        ) => {
          if (!mounted) {
            return;
          }

          setSession(newSession);

          const newRole =
            getRoleFromSession(
              newSession
            );

          /*
           * User logged out.
           */
          if (
            !newSession?.user?.id ||
            !newRole
          ) {
            setProfile(null);
            setProRow(null);
            setCustomerRow(null);

            setProfileLoading(false);

            return;
          }

          /*
           * User logged in.
           *
           * Start loading the profile BEFORE RoutingGate
           * makes any setup/tabs decision.
           */
          await fetchProfile(
            newSession.user.id,
            newRole
          );
        }
      );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  /**
   * ============================================================
   * SIGN OUT
   * ============================================================
   */

  const signOut = async () => {
    setProfileLoading(true);

    const {
      error,
    } = await supabase.auth.signOut();

    if (error) {
      console.error(
        'signOut error:',
        error.message
      );
    }

    setSession(null);
    setProfile(null);
    setProRow(null);
    setCustomerRow(null);

    setProfileLoading(false);
  };

  /**
   * ============================================================
   * PROFILE COMPLETE
   * ============================================================
   */

  const profileComplete =
    profile?.profile_complete === true ||
    (
      role === 'pro' &&
      proRow?.profile_complete === true
    ) ||
    (
      role === 'customer' &&
      customerRow?.profile_complete === true
    );

  /**
   * ============================================================
   * CONTEXT VALUE
   * ============================================================
   */

  const value: AuthState = {
    session,

    loading,

    profileLoading,

    authenticated: !!session,

    role,

    profile,

    proRow,

    customerRow,

    profileComplete,

    refreshProfile,

    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * ============================================================
 * USE AUTH
 * ============================================================
 */

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
}
