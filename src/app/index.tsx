import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Brand } from '@/constants/theme';

/**
 * Intentionally does nothing. `_layout.tsx`'s RoutingGate checks
 * onboardingComplete -> authenticated -> role -> profileComplete on
 * every mount and every auth/profile change, and redirects away from
 * here automatically. Keeping logic here too would just create a
 * second router fighting the first one.
 */
export default function Index() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Brand.secondaryBlue} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primaryDark,
  },
});