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
  keyboardType,
  autoCapitalize = 'words',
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

  const isValid = fullName.trim().length > 1 && serviceCategory.trim().length > 1;

  const handleContinue = async () => {
    if (!isValid || submitting || !session?.user?.id) return;
    setSubmitting(true);

    const { error } = await supabase
      .from('pros')
      .update({
        full_name: fullName.trim(),
        business_name: businessName.trim() || null,
        service_category: serviceCategory.trim(),
        phone: phone.trim() || null,
        profile_complete: true,
      })
      .eq('id', session.user.id);

    setSubmitting(false);

    if (error) {
      console.error('pro profile update error:', error.message);
      return;
    }

    await refreshProfile(); // routing gate sends them into (tabs)
  };

  return (
    <LinearGradient
      colors={[Brand.primaryDark, '#0F2340', Brand.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#ffffff" />
            </Pressable>

            <View style={styles.header}>
              <View style={styles.badge}>
                <Ionicons name="construct" size={26} color={Brand.secondaryBlue} />
              </View>
              <Text style={styles.title}>Tell us about{'\n'}
                <Text style={styles.titleBlue}>your business.</Text>
              </Text>
              <View style={styles.underline} />
              <Text style={styles.subtitle}>
                This helps homeowners find and trust you faster.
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
                placeholder="Plumbing, electrical, cleaning…"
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
              disabled={!isValid || submitting}
              style={[styles.button, (!isValid || submitting) && styles.buttonDisabled]}
            >
              <Text style={styles.buttonText}>{submitting ? 'Saving…' : 'Continue'}</Text>
            </PressableScale>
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
  subtitle: {
    fontSize: 15,
    fontFamily: 'Poppins_400Regular',
    color: '#C3CCD8',
    marginTop: 16,
    lineHeight: 22,
  },
  form: { gap: 18, marginBottom: 32 },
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
  button: {
    backgroundColor: Brand.primaryBlue,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 'auto',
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
});