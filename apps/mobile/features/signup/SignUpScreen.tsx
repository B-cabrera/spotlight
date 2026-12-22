import { useState } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { SignUpPhoneNumberStep } from '@/features/auth/SignUpPhoneNumberStep';
import { VerifyOtpStep } from '@/features/auth/VerifyOtpStep';

type SignUpStep = 'phone number' | 'verify';

/** Verifies the phone number; ProfileSetupScreen takes over from there. */
export function SignUpScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [step, setStep] = useState<SignUpStep>('phone number');
  const { startProfileSetup } = useAuth();

  return (
    <Screen>
      <Button onPress={() => (step === 'verify' ? setStep('phone number') : router.back())}>
        <Text>Back</Text>
      </Button>
      {step === 'phone number' ? (
        <SignUpPhoneNumberStep
          defaultPhoneNumber={phoneNumber}
          finalizePhoneNumber={(finalized) => {
            setPhoneNumber(finalized);
            setStep('verify');
          }}
        />
      ) : (
        <VerifyOtpStep phoneNumber={phoneNumber} next={startProfileSetup} />
      )}
    </Screen>
  );
}
