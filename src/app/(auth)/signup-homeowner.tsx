import { SignupScreen } from '@/components/SignupScreen';

export default function SignupCustomer() {
  return (
    <SignupScreen
      role="customer"
      badgeIcon="home-outline"
      headline="Create your"
      headlineAccent="customer account."
    />
  );
}