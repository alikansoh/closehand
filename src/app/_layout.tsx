import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';

import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  Stack,
  useRouter,
  useSegments,
} from 'expo-router';

import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';

import {
  AuthProvider,
  useAuth,
} from '@/hooks/useAuth';

import { useAuthDeepLinking } from '@/hooks/useAuthDeepLinking';

import {
  getOnboardingComplete,
  setOnboardingComplete as persistOnboardingComplete,
} from '@/lib/onboardingFlags';

import { Brand } from '@/constants/theme';

/**
 * ============================================================
 * ONBOARDING CONTEXT
 * ============================================================
 */

type OnboardingContextValue = {
  onboardingComplete: boolean | null;
  completeOnboarding: () => Promise<void>;
};

const OnboardingContext =
  createContext<OnboardingContextValue | null>(null);

export function useOnboarding() {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error(
      'useOnboarding must be used within RoutingGate'
    );
  }

  return context;
}

/**
 * ============================================================
 * ROUTING GATE
 * ============================================================
 */

function RoutingGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    loading: authLoading,
    profileLoading,
    authenticated,
    role,
    profileComplete,
  } = useAuth();

  const [
    onboardingComplete,
    setOnboardingComplete,
  ] = useState<boolean | null>(null);

  const [routing, setRouting] = useState(true);

  const router = useRouter();
  const segments = useSegments();

  useAuthDeepLinking();

  /**
   * ============================================================
   * LOAD ONBOARDING STATE
   * ============================================================
   */

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const value = await getOnboardingComplete();

        if (!mounted) return;

        setOnboardingComplete(value);
      } catch (error) {
        console.error(
          'Onboarding state error:',
          error
        );

        if (mounted) {
          setOnboardingComplete(false);
        }
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  /**
   * ============================================================
   * COMPLETE ONBOARDING
   * ============================================================
   */

  const completeOnboarding = useCallback(
    async () => {
      await persistOnboardingComplete();

      setOnboardingComplete(true);
    },
    []
  );

  /**
   * ============================================================
   * ROUTING
   * ============================================================
   */

  useEffect(() => {
    if (
      onboardingComplete === null ||
      authLoading ||
      profileLoading
    ) {
      setRouting(true);
      return;
    }

    const group = segments[0] as
      | '(onboarding)'
      | '(auth)'
      | '(setup)'
      | '(tabs)'
      | undefined;

    const path = segments.join('/');

    /**
     * ========================================================
     * PUBLIC ROUTES
     * ========================================================
     *
     * These screens must be accessible without authentication.
     *
     * IMPORTANT:
     *
     * We do NOT redirect these screens automatically.
     *
     * This prevents:
     *
     * Login -> Role
     *
     * from immediately becoming:
     *
     * Role -> Login
     */

    const publicRoutes = [
      '(onboarding)/welcome',
      '(onboarding)/role',
      '(auth)/login',
      '(auth)/signup-homeowner',
      '(auth)/signup-pro',
    ];

    const isPublicRoute =
      publicRoutes.includes(path);

    /**
     * ========================================================
     * NOT AUTHENTICATED
     * ========================================================
     */

    if (!authenticated) {
      /**
       * First-time user.
       *
       * If onboarding has not been completed,
       * allow onboarding screens to work normally.
       */

      if (!onboardingComplete) {
        if (
          group === '(onboarding)' ||
          group === '(auth)'
        ) {
          setRouting(false);
          return;
        }

        setRouting(true);

        if (
          path !== '(onboarding)/welcome'
        ) {
          router.replace(
            '/(onboarding)/welcome'
          );
        }

        return;
      }

      /**
       * Existing user who is logged out.
       *
       * Allow all public screens.
       *
       * DO NOT redirect:
       *
       * role -> login
       *
       * while the user is intentionally
       * navigating through onboarding/auth.
       */

      if (isPublicRoute) {
        setRouting(false);
        return;
      }

      /**
       * Logged out and trying to access
       * a protected screen.
       */

      setRouting(true);

      router.replace('/(auth)/login');

      return;
    }

    /**
     * ========================================================
     * AUTHENTICATED
     * ========================================================
     */

    /**
     * We now have a logged-in user.
     *
     * If the role has not loaded yet, wait.
     */

    if (!role) {
      setRouting(true);
      return;
    }

    /**
     * ========================================================
     * PROFILE NOT COMPLETE
     * ========================================================
     */

    if (!profileComplete) {
      const setupPath =
        role === 'pro'
          ? '(setup)/pro-setup'
          : '(setup)/customer-setup';

      if (path !== setupPath) {
        setRouting(true);

        router.replace(
          `/${setupPath}` as any
        );

        return;
      }

      setRouting(false);
      return;
    }

    /**
     * ========================================================
     * PROFILE COMPLETE
     * ========================================================
     */

    /**
     * A fully authenticated user should not remain
     * inside onboarding/auth/setup.
     */

    if (
      group === '(onboarding)' ||
      group === '(auth)' ||
      group === '(setup)' ||
      group === undefined
    ) {
      setRouting(true);

      router.replace(
        '/(tabs)/explore'
      );

      return;
    }

    /**
     * Already inside the application.
     */

    setRouting(false);
  }, [
    onboardingComplete,
    authLoading,
    profileLoading,
    authenticated,
    role,
    profileComplete,
    segments,
    router,
  ]);

  /**
   * ============================================================
   * CONTEXT
   * ============================================================
   */

  const contextValue = useMemo(
    () => ({
      onboardingComplete,
      completeOnboarding,
    }),
    [
      onboardingComplete,
      completeOnboarding,
    ]
  );

  /**
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (
    routing ||
    onboardingComplete === null ||
    authLoading ||
    profileLoading
  ) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={Brand.secondaryBlue}
        />
      </View>
    );
  }

  /**
   * ============================================================
   * APP
   * ============================================================
   */

  return (
    <OnboardingContext.Provider
      value={contextValue}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

/**
 * ============================================================
 * ROOT LAYOUT
 * ============================================================
 */

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color={Brand.secondaryBlue}
        />
      </View>
    );
  }

  return (
    <AuthProvider>
      <RoutingGate>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen
            name="(onboarding)"
          />

          <Stack.Screen
            name="(auth)"
          />

          <Stack.Screen
            name="(setup)"
          />

          <Stack.Screen
            name="(tabs)"
          />
        </Stack>
      </RoutingGate>
    </AuthProvider>
  );
}

/**
 * ============================================================
 * STYLES
 * ============================================================
 */

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primaryDark,
  },
});