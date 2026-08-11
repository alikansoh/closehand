import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function AccountType() {
  const selectAccountType = async (
    type: 'customer' | 'professional'
  ) => {
    await AsyncStorage.setItem('accountType', type);

    await AsyncStorage.setItem(
      'hasSeenOnboarding',
      'true'
    );

    router.replace('/auth-choice');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>CloseHand</Text>

      <Text style={styles.title}>
        How will you use CloseHand?
      </Text>

      <Text style={styles.subtitle}>
        Choose the option that best describes you.
      </Text>

      <Pressable
        style={styles.card}
        onPress={() => selectAccountType('customer')}
      >
        <Text style={styles.cardTitle}>
          Find a professional
        </Text>

        <Text style={styles.cardDescription}>
          Find trusted professionals for your home.
        </Text>
      </Pressable>

      <Pressable
        style={styles.card}
        onPress={() => selectAccountType('professional')}
      >
        <Text style={styles.cardTitle}>
          I'm a professional
        </Text>

        <Text style={styles.cardDescription}>
          Offer your services and find new customers.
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
    marginBottom: 50,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },

  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 16,
    padding: 22,
    marginBottom: 16,
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: '600',
  },

  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
});