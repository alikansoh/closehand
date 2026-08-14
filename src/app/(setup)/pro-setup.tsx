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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Brand } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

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

export default function ProSetup() {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [serviceCategory, setServiceCategory] = useState('');
  const [phone, setPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const { session, refreshProfile } = useAuth();

  const userId = session?.user?.id;

  const isValid =
    fullName.trim().length > 1 &&
    serviceCategory.trim().length > 1;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/(onboarding)/role');
  };

  const handleContinue = async () => {
    if (!isValid || submitting || !userId) {
      return;
    }

    setSubmitting(true);

    try {
      /*
       * ----------------------------------------------------------
       * 1. Update the common profile
       *
       * profiles contains:
       * - full_name
       * - phone
       * - role
       * ----------------------------------------------------------
       */

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
        })
        .eq('id', userId);

      if (profileError) {
        console.error(
          'pro profile update error:',
          profileError.message
        );

        Alert.alert(
          'Unable to save',
          profileError.message
        );

        return;
      }

      /*
       * ----------------------------------------------------------
       * 2. Update the pro-specific profile
       *
       * pros contains:
       * - business_name
       * - bio
       * - business_phone
       * - website
       * - years_experience
       * - city
       * - postcode
       * - latitude
       * - longitude
       * - verified
       * - profile_complete
       * ----------------------------------------------------------
       */

      const { error: proError } = await supabase
        .from('pros')
        .update({
          business_name: businessName.trim() || null,
          business_phone: phone.trim() || null,
          profile_complete: true,
        })
        .eq('id', userId);

      if (proError) {
        console.error(
          'pro setup update error:',
          proError.message
        );

        Alert.alert(
          'Unable to save',
          proError.message
        );

        return;
      }

      /*
       * ----------------------------------------------------------
       * 3. Find the service category
       *
       * serviceCategory is stored in service_categories,
       * not directly inside pros.
       * ----------------------------------------------------------
       */

      const { data: category, error: categoryError } =
        await supabase
          .from('service_categories')
          .select('id, name, slug')
          .ilike('name', serviceCategory.trim())
          .eq('active', true)
          .maybeSingle();

      if (categoryError) {
        console.error(
          'service category lookup error:',
          categoryError.message
        );

        Alert.alert(
          'Unable to save',
          categoryError.message
        );

        return;
      }

      /*
       * If the typed category doesn't exist yet, don't create
       * a fake category. Tell the user to choose/use a category
       * that exists in service_categories.
       */
      if (!category) {
        Alert.alert(
          'Service not found',
          'Please enter a service category that exists in the app, such as Plumbing, Electrical, or Cleaning.'
        );

        return;
      }

      /*
       * ----------------------------------------------------------
       * 4. Remove any existing service for this pro
       *
       * This makes Continue safe to press again.
       * ----------------------------------------------------------
       */

      const { error: deleteServiceError } = await supabase
        .from('pro_services')
        .delete()
        .eq('pro_id', userId);

      if (deleteServiceError) {
        console.error(
          'remove old service error:',
          deleteServiceError.message
        );

        Alert.alert(
          'Unable to save',
          deleteServiceError.message
        );

        return;
      }

      /*
       * ----------------------------------------------------------
       * 5. Connect the pro to the selected service category
       * ----------------------------------------------------------
       */

      const { error: serviceError } = await supabase
        .from('pro_services')
        .insert({
          pro_id: userId,
          service_category_id: category.id,
        });

      if (serviceError) {
        console.error(
          'pro service insert error:',
          serviceError.message
        );

        Alert.alert(
          'Unable to save',
          serviceError.message
        );

        return;
      }

      /*
       * ----------------------------------------------------------
       * 6. Refresh AuthProvider
       *
       * RoutingGate will see profileComplete === true
       * and send the pro into (tabs).
       * ----------------------------------------------------------
       */

      await refreshProfile();
    } catch (error) {
      console.error('pro setup error:', error);

      Alert.alert(
        'Something went wrong',
        'Please try again.'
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

            <View style={styles.header}>
              <View style={styles.badge}>
                <Ionicons
                  name="construct"
                  size={26}
                  color={Brand.secondaryBlue}
                />
              </View>

              <Text style={styles.title}>
                Tell us about{'\n'}
                <Text style={styles.titleBlue}>
                  your business.
                </Text>
              </Text>

              <View style={styles.underline} />

              <Text style={styles.subtitle}>
                This helps homeowners find and trust you
                faster.
              </Text>
            </View>

            <View style={styles.form}>
              <FormField
                label="Full name"
                icon="person-outline"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Jane Doe"
              />

              <FormField
                label="Business name (optional)"
                icon="briefcase-outline"
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="Doe Home Services"
              />

              <FormField
                label="Service category"
                icon="hammer-outline"
                value={serviceCategory}
                onChangeText={setServiceCategory}
                placeholder="Plumbing, Electrical, Cleaning…"
                autoCapitalize="words"
              />

              <FormField
                label="Phone number"
                icon="call-outline"
                value={phone}
                onChangeText={setPhone}
                placeholder="(555) 123-4567"
                keyboardType="phone-pad"
                autoCapitalize="none"
              />
            </View>

            <PressableScale
              onPress={handleContinue}
              disabled={
                !isValid ||
                submitting ||
                !userId
              }
              style={[
                styles.button,
                (!isValid ||
                  submitting ||
                  !userId) &&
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