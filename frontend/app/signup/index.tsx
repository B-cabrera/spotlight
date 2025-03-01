import { SafeAreaView } from 'react-native';
import { SpotlightButton } from '../../components/SpotlightButton';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { globalStyles } from '../../globalStyles';
import PhoneNumberStep from './PhoneNumberStep';
import VerifyOtpStep from './VerifyOtpStep';

export default function SignUpScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [finalPhoneNumber, setFinalPhoneNumber] = useState<string>('');

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <PhoneNumberStep
            finalizePhoneNumber={(phoneNumber) => {
              setFinalPhoneNumber(phoneNumber);
              setCurrentStep(2);
            }}
          />
        );
      case 2:
        return (
          <VerifyOtpStep next={() => setCurrentStep(3)} finalizedPhoneNumber={finalPhoneNumber} />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={globalStyles.safeAreaView}>
      <SpotlightButton text="Back" onPress={() => router.back()} />
      {renderStepContent()}
    </SafeAreaView>
  );
}
