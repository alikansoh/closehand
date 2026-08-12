import { useEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useFonts, Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { useAuthDeepLinking } from '@/hooks/useAuthDeepLinking';
import { getOnboardingComplete } from '@/lib/onboardingFlags';
import { Brand } from '@/constants/theme';

/**
 * Central routing gate — mirrors this decision tree exactly:
 *
 *   onboardingComplete?
 *     NO  -> (onboarding)/welcome
 *     YES -> authenticated?
 *              NO  -> (onboarding)/role
 *                      (role picker also links to (auth)/login for
 *                      returning users, and each role card routes to
 *                      its own (auth)/signup-{role} screen)
 *              YES -> role found? (checked by looking up which of
 *                     `homeowners` / `pros` has a row for this user)
 *                       NO  -> shouldn't happen if the signup trigger
 *                              ran; treated as an error state
 *                       YES -> profile complete?
 *                                NO  -> (setup)/{role}-setup
 *                                YES -> (tabs)  [main app]
 */
function RoutingGate({ children }: { children: React.ReactNode }) {
  const { loading: authLoading, authenticated, role, profileComplete } = useAuth();
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);
  const router = useRouter();
  const segments = useSegments();

  useAuthDeepLinking(); // completes the session when an email confirmation link is tapped

  useEffect(() => {
    getOnboardingComplete().then(setOnboardingComplete);
  }, []);

  const decideRoute = useCallback(() => {
    if (onboardingComplete === null || authLoading) return; // still resolving

    const group = segments[0]; // '(onboarding)' | '(auth)' | '(setup)' | '(tabs)' | undefined
    const path = segments.join('/');

    if (!onboardingComplete) {
      if (path !== '(onboarding)/welcome') router.replace('/(onboarding)/welcome');
      return;
    }

    if (!authenticated) {
      // Not logged in: only the role picker, login, and the two signup
      // screens are valid places to be. Anything else -> role picker.
      const allowedWhenLoggedOut =
        path === '(onboarding)/role' || group === '(auth)';
      if (!allowedWhenLoggedOut) router.replace('/(onboarding)/role');
      return;
    }

    if (!role) {
      // Authenticated but no row in either table — the signup trigger
      // should always prevent this. Surface it rather than loop forever.
      console.warn('Authenticated user has no role row in homeowners/pros.');
      return;
    }

    if (!profileComplete) {
      const setupPath = role === 'pro' ? '(setup)/pro-setup' : '(setup)/homeowner-setup';
      if (path !== setupPath) router.replace(`/${setupPath}` as any);
      return;
    }

    // Fully onboarded — send to main app if still sitting in a pre-app group
    if (['(onboarding)', '(auth)', '(setup)', undefined].includes(group as any)) {
      router.replace('/(tabs)');
    }
  }, [onboardingComplete, authLoading, authenticated, role, profileComplete, segments]);

  useEffect(() => {
    decideRoute();
  }, [decideRoute]);

  if (onboardingComplete === null || authLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Brand.secondaryBlue} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Brand.secondaryBlue} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <RoutingGate>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(setup)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </RoutingGate>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primaryDark,
  },
});