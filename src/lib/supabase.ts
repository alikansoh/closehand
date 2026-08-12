import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Store these in your .env / app.config.ts and read via expo-constants
// EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce', // required for deep-link email confirmation on mobile
  },
});


export type UserRole = 'homeowner' | 'pro';

export type HomeownerRow = {
  id: string;
  full_name: string | null;
  address: string | null;
  phone: string | null;
  profile_complete: boolean;
};

export type ProRow = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  service_category: string | null;
  phone: string | null;
  profile_complete: boolean;
};