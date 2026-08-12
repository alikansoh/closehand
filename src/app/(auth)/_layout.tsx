import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="signup-homeowner" />
      <Stack.Screen name="signup-pro" />
      <Stack.Screen name="login" />
    </Stack>
  );
}