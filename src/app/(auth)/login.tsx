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

import { Brand } from '@/constants/theme';

import { supabase } from '@/lib/supabase';

/**
 * ============================================================
 * PRESSABLE SCALE
 * ============================================================
 */

function PressableScale({
  onPress,
  disabled,
  style,
  children,
}: any) {
  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() =>
        !disabled && animateTo(0.97)
      }
      onPressOut={() =>
        !disabled && animateTo(1)
      }
    >
      <Animated.View
        style={[
          style,
          {
            transform: [
              {
                scale,
              },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/**
 * ============================================================
 * FORM FIELD
 * ============================================================
 */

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
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <View style={styles.inputWrap}>
        <Ionicons
          name={icon}
          size={18}
          color="#7C879A"
          style={styles.inputIcon}
        />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#6C7686"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          style={styles.input}
        />
      </View>
    </View>
  );
}

/**
 * ============================================================
 * LOGIN
 * ============================================================
 */

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const isValid =
    email.trim().includes('@') &&
    password.length >= 6;

  /**
   * ============================================================
   * LOGIN
   * ============================================================
   */

  const handleLogin = async () => {
    if (!isValid || submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const {
        data: authData,
        error: signInError,
      } =
        await supabase.auth.signInWithPassword({
          email: email
            .trim()
            .toLowerCase(),
          password,
        });

      if (signInError) {
        setError(
          signInError.message
        );
        return;
      }

      const user = authData.user;

      if (!user) {
        setError(
          'Unable to sign in. Please try again.'
        );

        return;
      }

      /**
       * ======================================================
       * LOAD PROFILE
       * ======================================================
       */

      const {
        data: profile,
        error: profileError,
      } =
        await supabase
          .from('profiles')
          .select(
            'id, role, full_name, phone'
          )
          .eq('id', user.id)
          .maybeSingle();

      if (profileError) {
        console.error(
          'Login profile error:',
          profileError.message
        );

        setError(
          'We signed you in, but could not load your profile.'
        );

        return;
      }

      if (!profile) {
        setError(
          'Your profile could not be found. Please contact support.'
        );

        return;
      }

      /**
       * ======================================================
       * CUSTOMER
       * ======================================================
       */

      if (profile.role === 'customer') {
        const {
          data: customer,
          error: customerError,
        } =
          await supabase
            .from('customers')
            .select(
              'profile_complete'
            )
            .eq('id', user.id)
            .maybeSingle();

        if (customerError) {
          console.error(
            'Login customer error:',
            customerError.message
          );

          setError(
            'Could not load your customer profile.'
          );

          return;
        }

        if (
          !customer?.profile_complete
        ) {
          router.replace(
            '/(setup)/customer-setup'
          );

          return;
        }

        router.replace(
          '/(tabs)/explore'
        );

        return;
      }

      /**
       * ======================================================
       * PRO
       * ======================================================
       */

      if (profile.role === 'pro') {
        const {
          data: pro,
          error: proError,
        } =
          await supabase
            .from('pros')
            .select(
              'profile_complete'
            )
            .eq('id', user.id)
            .maybeSingle();

        if (proError) {
          console.error(
            'Login pro error:',
            proError.message
          );

          setError(
            'Could not load your professional profile.'
          );

          return;
        }

        if (
          !pro?.profile_complete
        ) {
          router.replace(
            '/(setup)/pro-setup'
          );

          return;
        }

        router.replace(
          '/(tabs)/explore'
        );

        return;
      }

      /**
       * ======================================================
       * UNKNOWN ROLE
       * ======================================================
       */

      setError(
        'Your account role could not be determined.'
      );
    } catch (err) {
      console.error(
        'Login error:',
        err
      );

      setError(
        'Something went wrong while signing in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <LinearGradient
      colors={[
        Brand.primaryDark,
        '#0F2340',
        Brand.primaryDark,
      ]}
      start={{
        x: 0,
        y: 0,
      }}
      end={{
        x: 1,
        y: 1,
      }}
      style={styles.container}
    >
      <SafeAreaView
        style={styles.safeArea}
        edges={[
          'top',
          'bottom',
        ]}
      >
        <KeyboardAvoidingView
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
          style={{
            flex: 1,
          }}
        >
          <ScrollView
            contentContainerStyle={
              styles.scrollContent
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={
              false
            }
          >
            {/* BACK */}

            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              style={styles.backButton}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color="#ffffff"
              />
            </Pressable>

            {/* HEADER */}

            <View style={styles.header}>
              <Text style={styles.title}>
                Welcome{'\n'}

                <Text
                  style={styles.titleBlue}
                >
                  back.
                </Text>
              </Text>

              <View
                style={styles.underline}
              />

              <Text
                style={styles.subtitle}
              >
                Sign in to continue to your
                account.
              </Text>
            </View>

            {/* FORM */}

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
                placeholder="Your password"
                secureTextEntry
              />
            </View>

            {/* ERROR */}

            {error && (
              <Text
                style={styles.errorText}
              >
                {error}
              </Text>
            )}

            {/* LOGIN BUTTON */}

            <PressableScale
              onPress={handleLogin}
              disabled={
                !isValid ||
                submitting
              }
              style={[
                styles.button,
                (!isValid ||
                  submitting) &&
                  styles.buttonDisabled,
              ]}
            >
              <Text
                style={styles.buttonText}
              >
                {submitting
                  ? 'Signing in…'
                  : 'Sign in'}
              </Text>
            </PressableScale>

            {/* CHOOSE ROLE */}

            <Pressable
              onPress={() =>
                router.push(
                  '/(onboarding)/role'
                )
              }
              style={styles.switchLink}
              hitSlop={8}
            >
              <Text
                style={styles.switchText}
              >
                New here?{' '}

                <Text
                  style={
                    styles.switchTextBold
                  }
                >
                  Choose your role
                </Text>
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

/**
 * ============================================================
 * STYLES
 * ============================================================
 */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    flexGrow: 1,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor:
      'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 12,
  },

  header: {
    marginBottom: 28,
  },

  title: {
    fontSize: 28,
    fontFamily:
      'Poppins_700Bold',
    color: '#ffffff',
    lineHeight: 34,
    letterSpacing: -0.5,
  },

  titleBlue: {
    color: Brand.secondaryBlue,
  },

  underline: {
    width: 64,
    height: 4,
    borderRadius: 2,
    backgroundColor:
      Brand.accentOrange,
    marginTop: 14,
  },

  subtitle: {
    fontSize: 15,
    fontFamily:
      'Poppins_400Regular',
    color: '#C3CCD8',
    marginTop: 16,
    lineHeight: 22,
  },

  form: {
    gap: 18,
    marginBottom: 12,
  },

  field: {
    gap: 8,
  },

  fieldLabel: {
    fontSize: 13,
    fontFamily:
      'Poppins_600SemiBold',
    color: '#9AA5B4',
    letterSpacing: 0.2,
  },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor:
      'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor:
      'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  inputIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily:
      'Poppins_400Regular',
    color: '#ffffff',
  },

  errorText: {
    color: '#F87171',
    fontSize: 13,
    fontFamily:
      'Poppins_400Regular',
    marginBottom: 12,
    lineHeight: 20,
  },

  button: {
    backgroundColor:
      Brand.primaryBlue,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor:
      Brand.primaryBlue,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 5,
  },

  buttonDisabled: {
    opacity: 0.4,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily:
      'Poppins_600SemiBold',
    letterSpacing: 0.2,
  },

  switchLink: {
    alignItems: 'center',
    marginTop: 20,
  },

  switchText: {
    color: '#9AA5B4',
    fontSize: 14,
    fontFamily:
      'Poppins_400Regular',
  },

  switchTextBold: {
    color: Brand.secondaryBlue,
    fontFamily:
      'Poppins_600SemiBold',
  },
});