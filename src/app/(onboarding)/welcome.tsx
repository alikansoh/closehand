import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Welcome() {
  const handleGetStarted = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');

    router.replace('/(onboarding)/role');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>CloseHand</Text>

      <Text style={styles.title}>
        Trusted help, close at hand.
      </Text>

      <Text style={styles.description}>
        Find trusted professionals for your home repairs
        and maintenance.
      </Text>

      <Pressable
        style={styles.button}
        onPress={handleGetStarted}
      >
        <Text style={styles.buttonText}>
          Get Started
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  logo: {
    fontSize: 34,
    fontWeight: '700',
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 40,
  },

  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginTop: 15,
    lineHeight: 24,
  },

  button: {
    marginTop: 40,
    backgroundColor: '#000',
    paddingVertical: 16,
    paddingHorizontal: 60,
    borderRadius: 12,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});