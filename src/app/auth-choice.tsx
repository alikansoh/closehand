
import { router } from 'expo-router';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function AuthChoice() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>CloseHand</Text>

      <Text style={styles.title}>
        Welcome to CloseHand
      </Text>

      <Text style={styles.subtitle}>
        Get started by creating an account or signing in.
      </Text>

      <Pressable
        style={styles.primaryButton}
        onPress={() => router.push('/register')}
      >
        <Text style={styles.primaryText}>
          Create an account
        </Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.push('/login')}
      >
        <Text style={styles.secondaryText}>
          I already have an account
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },

  logo: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },

  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginTop: 12,
    marginBottom: 35,
    fontSize: 16,
  },

  primaryButton: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },

  primaryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },

  secondaryButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },

  secondaryText: {
    fontWeight: '600',
    fontSize: 16,
  },
});
