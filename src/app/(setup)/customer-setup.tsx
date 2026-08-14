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
import { useAuth } from '@/hooks/useAuth';

/**
 * Button that gently scales down on press.
 */
function PressableScale({
  onPress,
  disabled,
  style,
  children,
}: {
  onPress: () => void;
  disabled?: boolean;
  style?: any;
  children: React.ReactNode;
}) {
  const scale = useRef(new Animated.Value(1)).current;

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
      onPressIn={() => !disabled && animateTo(0.97)}
      onPressOut={() => !disabled && animateTo(1)}
    >
      <Animated.View
        style={[
          style,
          {
            transform: [{ scale }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/**
 * Reusable form field.
 */
function FormField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize = 'words',
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'words' | 'sentences';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>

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
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          style={styles.input}
        />
      </View>
    </View>
  );
}

export default function HomeownerSetup() {
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { session, refreshProfile } = useAuth();

  const isValid =
    fullName.trim().length > 1 &&
    address.trim().length > 3;

  /**
   * Go back to the previous screen.
   * If there is no screen to go back to, return to role selection.
   */
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/(onboarding)/role');
  };

  /**
   * Save homeowner/customer information.
   *
   * profiles:
   *   full_name
   *   phone
   *
   * customers:
   *   address_line1
   *   profile_complete
   */
  const handleContinue = async () => {
    if (
      !isValid ||
      submitting ||
      !session?.user?.id
    ) {
      return;
    }

    setSubmitting(true);

    const userId = session.user.id;

    try {
      // --------------------------------------------------
      // Update common profile information
      // --------------------------------------------------

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
        })
        .eq('id', userId);

      if (profileError) {
        console.error(
          'Profile update error:',
          profileError.message
        );
        return;
      }

      // --------------------------------------------------
      // Update customer/homeowner information
      // --------------------------------------------------

      const { error: customerError } = await supabase
        .from('customers')
        .update({
          address_line1: address.trim(),
          profile_complete: true,
        })
        .eq('id', userId);

      if (customerError) {
        console.error(
          'Customer update error:',
          customerError.message
        );
        return;
      }

      // --------------------------------------------------
      // Refresh AuthProvider state.
      // RoutingGate will then send the user to (tabs).
      // --------------------------------------------------

      await refreshProfile();
    } catch (error) {
      console.error(
        'Homeowner setup error:',
        error
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LinearGradient
      colors={[
        Brand.primaryDark,
        '#0F2340',
        Brand.primaryDark,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom']}
      >
        <KeyboardAvoidingView
          behavior={
            Platform.OS === 'ios'
              ? 'padding'
              : undefined
          }
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Back button */}

            <Pressable
              onPress={handleBack}
              hitSlop={10}
              style={styles.backButton}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color="#ffffff"
              />
            </Pressable>

            {/* Header */}

            <View style={styles.header}>
              <View style={styles.badge}>
                <Ionicons
                  name="home"
                  size={26}
                  color={Brand.secondaryBlue}
                />
              </View>

              <Text style={styles.title}>
                Tell us about{'\n'}
                <Text style={styles.titleBlue}>
                  your home.
                </Text>
              </Text>

              <View style={styles.underline} />

              <Text style={styles.subtitle}>
                This helps us match you with the right
                pros nearby.
              </Text>
            </View>

            {/* Form */}

            <View style={styles.form}>
              <FormField
                label="Full name"
                icon="person-outline"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Jane Doe"
              />

              <FormField
                label="Home address"
                icon="location-outline"
                value={address}
                onChangeText={setAddress}
                placeholder="123 Main St, City, Postcode"
                autoCapitalize="sentences"
              />

              <FormField
                label="Phone number"
                icon="call-outline"
                value={phone}
                onChangeText={setPhone}
                placeholder="07123 456789"
                keyboardType="phone-pad"
                autoCapitalize="none"
              />
            </View>

            {/* Continue */}

            <PressableScale
              onPress={handleContinue}
              disabled={!isValid || submitting}
              style={[
                styles.button,
                (!isValid || submitting) &&
                  styles.buttonDisabled,
              ]}
            >
              <Text style={styles.buttonText}>
                {submitting
                  ? 'Saving…'
                  : 'Continue'}
              </Text>
            </PressableScale>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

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

  badge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor:
      'rgba(79,142,247,0.15)',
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

  titleBlue: {
    color: Brand.secondaryBlue,
  },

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
  },

  form: {
    gap: 18,
    marginBottom: 32,
  },

  field: {
    gap: 8,
  },

  fieldLabel: {
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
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
    fontFamily: 'Poppins_400Regular',
    color: '#ffffff',
  },

  button: {
    backgroundColor: Brand.primaryBlue,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 'auto',

    shadowColor: Brand.primaryBlue,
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
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: 0.2,
  },
});