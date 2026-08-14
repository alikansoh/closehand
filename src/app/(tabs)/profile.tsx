import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Brand } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export default function Profile() {
  const { profile, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();

      // After logout, go directly to Login.
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons
            name="person"
            size={32}
            color={Brand.secondaryBlue}
          />
        </View>

        <Text style={styles.title}>
          {profile?.full_name || 'Profile'}
        </Text>

        <Text style={styles.role}>
          {profile?.role === 'customer'
            ? 'Customer'
            : profile?.role === 'pro'
              ? 'Professional'
              : ''}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>

        <Text style={styles.label}>Full name</Text>
        <Text style={styles.value}>
          {profile?.full_name || 'Not set'}
        </Text>

        <Text style={styles.label}>Phone</Text>
        <Text style={styles.value}>
          {profile?.phone || 'Not set'}
        </Text>
      </View>

      <Pressable
        onPress={handleLogout}
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.logoutPressed,
        ]}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color="#FFFFFF"
        />

        <Text style={styles.logoutText}>
          Log out
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.primaryDark,
    paddingHorizontal: 24,
    paddingTop: 60,
  },

  header: {
    alignItems: 'center',
    marginBottom: 32,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(79,142,247,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontFamily: 'Poppins_700Bold',
  },

  role: {
    color: '#9AA5B4',
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    marginTop: 4,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    marginBottom: 20,
  },

  label: {
    color: '#7C879A',
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
    marginTop: 12,
  },

  value: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'Poppins_400Regular',
    marginTop: 4,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 16,
  },

  logoutPressed: {
    opacity: 0.7,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
});
