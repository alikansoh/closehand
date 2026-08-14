import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  }
);

export type UserRole = 'pro' | 'customer';

export type ProfileRow = {
  id: string;
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type ProRow = {
  id: string;
  business_name: string | null;
  bio: string | null;
  business_phone: string | null;
  website: string | null;
  years_experience: number | null;
  city: string | null;
  postcode: string | null;
  latitude: number | null;
  longitude: number | null;
  verified: boolean;
  profile_complete: boolean;
  created_at: string;
  updated_at: string;
};

export type CustomerRow = {
  id: string;
  customer_type:
    | 'homeowner'
    | 'tenant'
    | 'landlord'
    | 'other';
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  postcode: string | null;
  latitude: number | null;
  longitude: number | null;
  profile_complete: boolean;
  created_at: string;
  updated_at: string;
};

export type ServiceCategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  active: boolean;
  created_at: string;
};

export type ProServiceRow = {
  pro_id: string;
  service_category_id: string;
  created_at: string;
};

export type ProPortfolioImageRow = {
  id: string;
  pro_id: string;
  image_path: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
};