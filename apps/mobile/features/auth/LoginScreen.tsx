import { useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { LoginPhoneNumberStep } from './LoginPhoneNumberStep';
import { VerifyOtpStep } from './VerifyOtpStep';

type LoginStep = 'phone number' | 'verify';

export function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [step, setStep] = useState<LoginStep>('phone number');
  const { signIn } = useAuth();

  return (
    <Screen>
      <Button onPress={() => (step === 'verify' ? setStep('phone number') : router.back())}>
        <Text>Back</Text>
      </Button>
      {step === 'phone number' ? (
        <LoginPhoneNumberStep
          defaultPhoneNumber={phoneNumber}
          finalizePhoneNumber={(finalized) => {
            setPhoneNumber(finalized);
            setStep('verify');
          }}
        />
      ) : (
        <VerifyOtpStep phoneNumber={phoneNumber} next={signIn} />
      )}
    </Screen>
  );
}
