import { useState } from 'react';
import { SafeAreaView, Text } from 'react-native';
import { SpotlightButton } from '../../components/SpotlightButton';
import { PRIMARY_BACKGROUND } from '../../globalStyles';
import { router } from 'expo-router';
import LoginPhoneNumberStep from './LoginPhoneNumberStep';
import VerifyOtpStep from '../signup/VerifyOtpStep';

enum LoginSteps {
  PHONE_NUMBER = 'phone number',
  VERIFY = 'verify',
}

export default function LoginScreen() {
  const [finalizedPhoneNumber, setFinalizedPhoneNumber] = useState('');
  const [currentStep, setCurrentStep] = useState<`${LoginSteps}`>(LoginSteps.PHONE_NUMBER);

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
        return (
          <VerifyOtpStep
            finalizedPhoneNumber={finalizedPhoneNumber}
            next={() => router.push('/(tabs)/home')}
          />
        );
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: PRIMARY_BACKGROUND,
      }}
    >
      <SpotlightButton text="Back" onPress={() => router.back()} />
      {renderStepContent()}
    </SafeAreaView>
  );
}
