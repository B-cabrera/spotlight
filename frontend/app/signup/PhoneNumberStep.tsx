import { View, TextInput, Text } from 'react-native';
import { useState } from 'react';
import { SpotlightButton } from '../../components/SpotlightButton';
import { Banner } from '../../components/Banner';
import { useSignUpWithPhoneNumberMutation } from '../../fetcher/mutations/useSignUpWithPhoneNumberMutation';
import { signUpSchema } from '../../../validation/auth.schema';
import { phoneNumberStepStyles } from './styles';

type PhoneNumberStepProps = {
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export const PhoneNumberStep = ({ finalizePhoneNumber }: PhoneNumberStepProps) => {
  const {
    mutate: submitPhoneNumber,
    error,
    reset,
  } = useSignUpWithPhoneNumberMutation(() => finalizePhoneNumber(`1${rawPhoneNumber}`));

  const [rawPhoneNumber, setRawPhoneNumber] = useState('');
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState('');
  const [isInvalidPhoneNumber, setIsInvalidPhoneNumber] = useState(false);

  return (
    <>
      <View style={phoneNumberStepStyles.container}>
        <Text style={phoneNumberStepStyles.welcomeText}>Welcome!</Text>
        <Text style={phoneNumberStepStyles.instructionText}>
          To begin, please enter your phone number. We will send a one-time code to verify.
        </Text>
      </View>
      <View style={phoneNumberStepStyles.phoneNumberContainer}>
        <Text style={phoneNumberStepStyles.countryCodeText}>+1</Text>
        <TextInput
          style={phoneNumberStepStyles.phoneNumberInput}
          keyboardType="number-pad"
          value={displayPhoneNumber}
          onChange={(e) => {
            if (error) reset();
            if (isInvalidPhoneNumber) setIsInvalidPhoneNumber(false);

            let rawText = e.nativeEvent.text.replace(/\D/g, '');
            let displayText = rawText.replace(/(\d{3})(\d{3})(\d{1,4})/, '$1-$2-$3');
            if (rawText.length <= 3) {
              displayText = rawText;
            } else if (rawText.length <= 6) {
              displayText = rawText.replace(/(\d{3})(\d+)/, '$1-$2');
            }
            setRawPhoneNumber(rawText);
            setDisplayPhoneNumber(displayText);
          }}
          maxLength={12}
        />
      </View>
      {isInvalidPhoneNumber && <Banner text="Invalid phone number." type="error" />}
      {error && <Banner text={error.message} type="error" />}
      <SpotlightButton
        text="Next"
        onPress={async () => {
          if (!signUpSchema.safeParse({ phoneNumber: `1${rawPhoneNumber}` }).success) {
            setIsInvalidPhoneNumber(true);
            return;
          }

          submitPhoneNumber(`1${rawPhoneNumber}`);
        }}
        style={phoneNumberStepStyles.buttonStyle}
        textStyle={phoneNumberStepStyles.buttonTextStyle}
        disabled={rawPhoneNumber.length < 10}
      />
    </>
  );
};
