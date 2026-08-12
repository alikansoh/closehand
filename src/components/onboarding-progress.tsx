import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { Brand } from '@/constants/theme';

type StepItem = {
  label: string;
  route: string;
};

const STEPS: StepItem[] = [
  { label: 'Start', route: '/' },
  { label: 'Account', route: '/account-type' },
  { label: 'Access', route: '/auth-choice' },
];

export function OnboardingProgress() {
  const pathname = usePathname();

  const currentIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.route === pathname)
  );

  const progressPercent = ((currentIndex + 1) / STEPS.length) * 100;

  const goToStep = (index: number) => {
    if (index <= currentIndex) {
      router.push(STEPS[index].route as any);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <ThemedText style={styles.stepText}>
          Step {currentIndex + 1} of {STEPS.length}
        </ThemedText>
        <ThemedText style={styles.percentText}>{Math.round(progressPercent)}%</ThemedText>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progressPercent}%` }]} />
      </View>

      <View style={styles.tabs}>
        {STEPS.map((step, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          const isClickable = index <= currentIndex;

          return (
            <TouchableOpacity
              key={step.route}
              style={[
                styles.tab,
                isActive && styles.tabActive,
                isCompleted && styles.tabCompleted,
                !isClickable && styles.tabDisabled,
              ]}
              activeOpacity={isClickable ? 0.85 : 1}
              onPress={() => goToStep(index)}
              disabled={!isClickable}
            >
              <ThemedText
                style={[
                  styles.tabText,
                  isActive && styles.tabTextActive,
                  isCompleted && styles.tabTextCompleted,
                  !isClickable && styles.tabTextDisabled,
                ]}
              >
                {step.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
  },
  percentText: {
    color: Brand.secondaryBlue,
    fontSize: 12,
    fontFamily: 'Poppins_700Bold',
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.09)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Brand.primaryBlue,
    borderRadius: 999,
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flex: 1,
    minHeight: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tabActive: {
    backgroundColor: 'rgba(21,101,255,0.18)',
    borderColor: Brand.primaryBlue,
  },
  tabCompleted: {
    backgroundColor: 'rgba(255,193,7,0.14)',
    borderColor: Brand.accentOrange,
  },
  tabDisabled: {
    opacity: 0.5,
  },
  tabText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
  },
  tabTextActive: {
    color: '#BFDBFE',
  },
  tabTextCompleted: {
    color: '#FFE49B',
  },
  tabTextDisabled: {
    color: '#6B7280',
  },
});