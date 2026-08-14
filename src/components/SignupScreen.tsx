import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Brand } from '@/constants/theme';
import { supabase, UserRole } from '@/lib/supabase';

function PressableScale({ onPress, disabled, style, children }: any) {
  const scale = useRef(new Animated.Value(1)).current;
  const animateTo = (v: number) =>
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => !disabled && animateTo(0.97)}
      onPressOut={() => !disabled && animateTo(1)}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

function FormField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
}: any) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrap}>
        <Ionicons name={icon} size={18} color="#7C879A" style={styles.inputIcon} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#6C7686"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          style={styles.input}
        />
      </View>
    </View>
  );
}

export function SignupScreen({
  role,
  badgeIcon,
  headline,
  headlineAccent,
}: {
  role: UserRole;
  badgeIcon: keyof typeof Ionicons.glyphMap;
  headline: string;
  headlineAccent: string;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  const isValid = email.includes('@') && password.length >= 6;

  // Falls back to a known route if there's no screen to go back to
  // (e.g. this screen was reached via router.replace or a deep link).
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const handleSignup = async () => {
    if (!isValid || submitting) return;
  
    setSubmitting(true);
    setError(null);
  
    try {
      // This creates the correct redirect URL for the current
      // Expo environment.
      const redirectTo = Linking.createURL('auth/callback');
  
      console.log('Email redirect URL:', redirectTo);
  
      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              role,
            },
            emailRedirectTo: redirectTo,
          },
        });
  
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
  
      console.log('Signup successful:', data.user?.id);

      // Supabase intentionally does NOT return an error when the email is
      // already registered — to avoid leaking which emails have accounts.
      // Instead it returns a "fake" user object with no session. Depending
      // on SDK/project version this s  ws up in one of two ways, so we
      // check both:
      //   1. `identities` is an empty array (most common signal), or
      //   2. `confirmed_at` is already set (a real past timestamp) — which
      //      only happens for an account that was already verified before.
      //      A genuinely new signup always has `confirmed_at: null` until
      //      the user taps the confirmation link.
      const identities = data.user?.identities ?? [];
      const alreadyRegisteredAndConfirmed =
        !data.session && !!data.user && (identities.length === 0 || !!data.user.confirmed_at);

      if (alreadyRegisteredAndConfirmed) {
        setError('An account with this email already exists. Please sign in instead.');
        return;
      }
  
      if (!data.session) {
        // Email confirmation is required for a genuinely new signup
        // (or a previously-unconfirmed account, which gets its
        // confirmation email resent here).
        setCheckEmail(true);
        return;
      }
  
      // Confirmation is disabled, so we already have a session.
      await supabase.auth.refreshSession();
  
    } catch (err) {
      console.error('Signup error:', err);
  
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checkEmail) {
    return (
      <LinearGradient
        colors={[Brand.primaryDark, '#0F2340', Brand.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <View style={styles.checkEmailWrap}>
            <View style={styles.checkEmailBadge}>
              <Ionicons name="mail-outline" size={30} color={Brand.secondaryBlue} />
            </View>
            <Text style={styles.title}>Check your{'\n'}
              <Text style={styles.titleBlue}>inbox.</Text>
            </Text>
            <View style={styles.underline} />
            <Text style={styles.checkEmailText}>
              We sent a confirmation link to {email}. Tap it, then come back and sign in.
            </Text>
            <Pressable onPress={() => router.replace('/(auth)/login')} style={styles.checkEmailButton}>
              <Text style={styles.checkEmailButtonText}>Go to sign in</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[Brand.primaryDark, '#0F2340', Brand.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <Pressable onPress={handleBack} hitSlop={10} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#ffffff" />
            </Pressable>

            <View style={styles.header}>
              <View style={styles.badge}>
                <Ionicons name={badgeIcon} size={26} color={Brand.secondaryBlue} />
              </View>
              <Text style={styles.title}>{headline}{'\n'}
                <Text style={styles.titleBlue}>{headlineAccent}</Text>
              </Text>
              <View style={styles.underline} />
            </View>

            <View style={styles.form}>
              <FormField
                label="Email"
                icon="mail-outline"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
              />
              <FormField
                label="Password"
                icon="lock-closed-outline"
                value={password}
                onChangeText={setPassword}
                placeholder="At least 6 characters"
                secureTextEntry
              />
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <PressableScale
              onPress={handleSignup}
              disabled={!isValid || submitting}
              style={[styles.button, (!isValid || submitting) && styles.buttonDisabled]}
            >
              <Text style={styles.buttonText}>{submitting ? 'Creating…' : 'Create account'}</Text>
            </PressableScale>

            <Pressable onPress={() => router.push('/(auth)/login')} style={styles.switchLink}>
              <Text style={styles.switchText}>
                Already have an account? <Text style={styles.switchTextBold}>Sign in</Text>
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 32, flexGrow: 1 },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  header: { marginBottom: 28 },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(79,142,247,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Poppins_700Bold',
    color: '#ffffff',
    lineHeight: 34,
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
  form: { gap: 18, marginBottom: 12 },
  field: { gap: 8 },
  fieldLabel: {
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
    color: '#9AA5B4',
    letterSpacing: 0.2,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: 'Poppins_400Regular',
    color: '#ffffff',
  },
  errorText: {
    color: '#F87171',
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    marginBottom: 12,
  },
  button: {
    backgroundColor: Brand.primaryBlue,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: Brand.primaryBlue,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: 0.2,
  },
  switchLink: { alignItems: 'center', marginTop: 20 },
  switchText: {
    color: '#9AA5B4',
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
  },
  switchTextBold: {
    color: Brand.secondaryBlue,
    fontFamily: 'Poppins_600SemiBold',
  },
  checkEmailWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  checkEmailBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(79,142,247,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  checkEmailText: {
    fontSize: 15,
    fontFamily: 'Poppins_400Regular',
    color: '#C3CCD8',
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 22,
  },
  checkEmailButton: {
    marginTop: 32,
    backgroundColor: Brand.primaryBlue,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 16,
  },
  checkEmailButtonText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
  },
});