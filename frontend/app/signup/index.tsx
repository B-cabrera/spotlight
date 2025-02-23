import { KeyboardAvoidingView, SafeAreaView } from 'react-native';
import { SpotlightButton } from '../../components/SpotlightButton';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { globalStyles } from '../../globalStyles';
import { PhoneNumberStep } from './PhoneNumberStep';

export default function SignUpScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [finalPhoneNumber, setFinalPhoneNumber] = useState<string | null>(null);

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
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={globalStyles.safeAreaView}>
      <SpotlightButton text="Back" onPress={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1, padding: 50, gap: 50 }}>
        {renderStepContent()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
