import { useState } from 'react';
import { SafeAreaView } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { PRIMARY_BACKGROUND } from '../../globalStyles';
import { router } from 'expo-router';
import LoginPhoneNumberStep from './LoginPhoneNumberStep';
import VerifyOtpStep from '../signup/VerifyOtpStep';
import { useAuth } from '../../auth/AuthProvider';

enum LoginSteps {
  PHONE_NUMBER = 'phone number',
  VERIFY = 'verify',
}

export default function LoginScreen() {
  const [finalizedPhoneNumber, setFinalizedPhoneNumber] = useState('');
  const [currentStep, setCurrentStep] = useState<`${LoginSteps}`>(LoginSteps.PHONE_NUMBER);
  const { signIn } = useAuth();

  const renderStepContent = () => {
    switch (currentStep) {
      case LoginSteps.PHONE_NUMBER:
        return (
          <LoginPhoneNumberStep
            finalizePhoneNumber={(phoneNumber) => {
              setFinalizedPhoneNumber(phoneNumber);
              setCurrentStep(LoginSteps.VERIFY);
            }}
          />
        );
      case LoginSteps.VERIFY:
        return <VerifyOtpStep finalizedPhoneNumber={finalizedPhoneNumber} next={signIn} />;
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: PRIMARY_BACKGROUND,
      }}
    >
      <Button onPress={() => router.back()}>
        <Text>Back</Text>
      </Button>
      {renderStepContent()}
    </SafeAreaView>
  );
}
