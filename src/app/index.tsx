import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

type Destination =
  | '/account-type'
  | '/auth-choice'
  | '/explore';

export default function Index() {
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] =
    useState<Destination>('/account-type');

  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async () => {
    try {
      const hasSeenOnboarding =
        await AsyncStorage.getItem('hasSeenOnboarding');

      const token =
        await AsyncStorage.getItem('authToken');

      if (!hasSeenOnboarding) {
        setDestination('/account-type');
      } else if (token) {
        setDestination('/explore');
      } else {
        setDestination('/auth-choice');
      }
    } catch (error) {
      console.error('Failed to check app state:', error);

      setDestination('/account-type');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null;
  }

  return <Redirect href={destination} />;
}