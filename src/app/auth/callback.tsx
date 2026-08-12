import { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const params = useLocalSearchParams<{
    code?: string;
    error?: string;
    error_code?: string;
    error_description?: string;
  }>();

  useEffect(() => {
    const handleCallback = async () => {
      console.log('AUTH CALLBACK PARAMS:', params);

      // Supabase returned an error
      if (params.error) {
        console.error(
          'Supabase auth error:',
          params.error,
          params.error_code,
          params.error_description
        );
        return;
      }

      const code = params.code;

      if (!code) {
        console.error('No authentication code found');
        return;
      }

      console.log('AUTH CODE FOUND');

      const { error } =
        await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        console.error(
          'exchangeCodeForSession error:',
          error.message
        );
        return;
      }

      console.log('AUTH SESSION CREATED');

      // Your AuthProvider / RoutingGate will now
      // see the authenticated session.
      router.replace('/');
    };

    handleCallback();
  }, [
    params.code,
    params.error,
    params.error_code,
    params.error_description,
  ]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ActivityIndicator size="large" />

      <Text style={{ marginTop: 16 }}>
        Confirming your email...
      </Text>
    </View>
  );
}