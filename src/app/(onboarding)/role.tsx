import { useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Brand } from '@/constants/theme';
import { UserRole } from '@/lib/supabase';

const { width } = Dimensions.get('window');

type RoleOption = {
  key: UserRole;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: '/(auth)/signup-homeowner' | '/(auth)/signup-pro';
};

const ROLES: RoleOption[] = [
  {
    key: 'homeowner',
    title: 'I need a service',
    description: 'Find and book trusted, verified pros for jobs around your home.',
    icon: 'home-outline',
    route: '/(auth)/signup-homeowner',
  },
  {
    key: 'pro',
    title: "I'm a professional",
    description: 'Get discovered, manage bookings, and grow your business.',
    icon: 'construct-outline',
    route: '/(auth)/signup-pro',
  },
];

function RoleCard({ role, onPress }: { role: RoleOption; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const animateTo = (v: number) =>
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  return (
    <Pressable onPress={onPress} onPressIn={() => animateTo(0.97)} onPressOut={() => animateTo(1)}>
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <View style={styles.iconWrap}>
          <Ionicons name={role.icon} size={28} color={Brand.secondaryBlue} />
        </View>
        <View style={styles.cardText}>
          <Text style={styles.cardTitle}>{role.title}</Text>
          <Text style={styles.cardDescription}>{role.description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#7C879A" />
      </Animated.View>
    </Pressable>
  );
}

export default function RoleSelection() {
  return (
    <LinearGradient
      colors={[Brand.primaryDark, '#0F2340', Brand.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Text style={styles.title}>How will you use{'\n'}
            <Text style={styles.titleBlue}>CloseHand?</Text>
          </Text>
          <View style={styles.underline} />
          <Text style={styles.subtitle}>
            Choose an option below — this determines your account type.
          </Text>
        </View>

        <View style={styles.cards}>
          {ROLES.map((role) => (
            <RoleCard key={role.key} role={role} onPress={() => router.push(role.route)} />
          ))}
        </View>

        <Pressable onPress={() => router.push('/(auth)/login')} style={styles.loginLink}>
          <Text style={styles.loginLinkText}>
            Already have an account? <Text style={styles.loginLinkBold}>Sign in</Text>
          </Text>
        </Pressable>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  header: { marginBottom: 36 },
  title: {
    fontSize: 30,
    fontFamily: 'Poppins_700Bold',
    color: '#ffffff',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  titleBlue: { color: Brand.secondaryBlue },
  underline: {
    width: 64,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.accentOrange,
    marginTop: 14,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: 'Poppins_400Regular',
    color: '#C3CCD8',
    marginTop: 16,
    lineHeight: 22,
    maxWidth: width * 0.8,
  },
  cards: { gap: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    padding: 18,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(79,142,247,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardText: { flex: 1 },
  cardTitle: {
    fontSize: 17,
    fontFamily: 'Poppins_600SemiBold',
    color: '#ffffff',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13.5,
    fontFamily: 'Poppins_400Regular',
    color: '#9AA5B4',
    lineHeight: 19,
  },
  loginLink: { alignItems: 'center', marginTop: 28 },
  loginLinkText: {
    color: '#9AA5B4',
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
  },
  loginLinkBold: {
    color: Brand.secondaryBlue,
    fontFamily: 'Poppins_600SemiBold',
  },
});