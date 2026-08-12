import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { supabase } from '@/lib/supabase';

export function useAuthDeepLinking() {
  useEffect(() => {
    const handleUrl = async (url: string | null) => {
      if (!url) return;

      console.log('Deep link received:', url);

      const { queryParams } = Linking.parse(url);

      const code = queryParams?.code;

      if (typeof code !== 'string') {
        console.log('No auth code found');
        return;
      }

      const { error } =
        await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        console.error(
          'exchangeCodeForSession error:',
          error.message
        );
        return;
      }

      console.log(
        'Email confirmed and session created'
      );
    };

    // App was closed and opened by the email link
    Linking.getInitialURL().then(handleUrl);

    // App was already open when the link was pressed
    const subscription =
      Linking.addEventListener('url', ({ url }) => {
        handleUrl(url);
      });

    return () => {
      subscription.remove();
    };
  }, []);
}