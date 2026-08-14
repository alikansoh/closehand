import { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const params = useLocalSearchParams();

  useEffect(() => {
    let mounted = true;

    const handleCallback = async () => {
      try {
        /*
         * Supabase PKCE returns a ?code=...
         * parameter to the callback.
         */
        const code =
          typeof params.code === 'string'
            ? params.code
            : null;

        if (!code) {
          /*
           * Sometimes the session may already have been
           * established by the auth listener.
           */
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!mounted) return;

          if (session) {
            router.replace('/(tabs)/explore');
            return;
          }

          console.error(
            'Auth callback: no authorization code found.'
          );

          router.replace('/(auth)/login');
          return;
        }

        /*
         * Exchange the email confirmation code
         * for a Supabase session.
         */
        const {
          data,
          error,
        } = await supabase.auth.exchangeCodeForSession(
          code
        );

        if (error) {
          console.error(
            'exchangeCodeForSession error:',
            error.message
          );

          if (mounted) {
            router.replace('/(auth)/login');
          }

          return;
        }

        if (!mounted) return;

        if (!data.session) {
          console.error(
            'Auth callback: session was not created.'
          );

          router.replace('/(auth)/login');
          return;
        }

        /*
         * We now have a valid authenticated session.
         *
         * The root routing/auth system will determine
         * whether the user needs setup or can enter
         * the app.
         */
        router.replace('/(tabs)/explore');
      } catch (error) {
        console.error(
          'Auth callback error:',
          error
        );

        if (mounted) {
          router.replace('/(auth)/login');
        }
      }
    };

    handleCallback();

    return () => {
      mounted = false;
    };
  }, [params.code]);

  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color="#4F8EF7"
      />

      <Text style={styles.text}>
        Confirming your account…
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F2340',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  text: {
    marginTop: 16,
    color: '#ffffff',
    fontSize: 16,
  },
});