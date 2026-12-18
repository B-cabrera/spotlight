import { useState } from 'react';
import { Screen } from '@/components/ui/screen';
import { SpotlightButton } from '../../components/SpotlightButton';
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
    <Screen>
      <SpotlightButton text="Back" onPress={() => router.back()} />
      {renderStepContent()}
    </Screen>
  );
}
