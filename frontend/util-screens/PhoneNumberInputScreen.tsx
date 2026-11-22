import { useState } from 'react';
import { KeyboardAvoidingView, View, TextInput, ActivityIndicator, Text } from 'react-native';
import { signUpSchema } from '../../validation/auth.schema';
import { Banner } from '../components/Banner';
import { SpotlightButton } from '../components/SpotlightButton';
import { BLACK, TERTIARY_COLOR } from '../globalStyles';
import { UseMutationResult } from '@tanstack/react-query';
import { useDelayedLoading } from '../hooks/useDelayedLoading';

type PhoneNumberStepProps = {
  titleText: string;
  descriptionText: string;
  mutation: (onSuccess?: () => void) => UseMutationResult<object, Error, string, unknown>;
  mutationSuccessFn: (phoneNumber: string) => void;
};

export default function PhoneNumberStep({
  titleText,
  descriptionText,
  mutation,
  mutationSuccessFn,
}: PhoneNumberStepProps) {
  const [rawPhoneNumber, setRawPhoneNumber] = useState('');
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState('');
  const [isInvalidPhoneNumber, setIsInvalidPhoneNumber] = useState(false);
  const {
    mutate: submitPhoneNumber,
    error,
    reset,
    isPending,
  } = mutation(() => mutationSuccessFn(`1${rawPhoneNumber}`));
  const { delayedLoading } = useDelayedLoading(isPending, 500);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{
        padding: 50,
        flex: 1,
        gap: '10%',
      }}
    >
      <View
        style={{
          gap: 48,
        }}
      >
        <Text
          style={{
            fontSize: 32,
            letterSpacing: 2,
            fontFamily: 'Montserrat',
            color: TERTIARY_COLOR,
            fontWeight: '600',
          }}
        >
          {titleText}
        </Text>
        <Text
          style={{
            fontSize: 13,
            letterSpacing: 2,
            fontFamily: 'Montserrat',
            color: TERTIARY_COLOR,
            fontWeight: '400',
          }}
        >
          {descriptionText}
        </Text>
      </View>
      <View
        style={{
          gap: 50,
        }}
      >
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 26,
              marginRight: 8,
              color: TERTIARY_COLOR,
              fontFamily: 'Montserrat',
              fontWeight: '300',
            }}
          >
            +1
          </Text>
          <TextInput
            style={{
              borderBottomColor: BLACK,
              borderBottomWidth: 2,
              flex: 0.9,
              fontSize: 26,
              color: TERTIARY_COLOR,
              fontFamily: 'Montserrat',
              fontWeight: '300',
              letterSpacing: 2,
              paddingLeft: 8,
            }}
            keyboardType="number-pad"
            value={displayPhoneNumber}
            onChange={(e) => {
              if (error) reset();
              if (isInvalidPhoneNumber) setIsInvalidPhoneNumber(false);

              const rawText = e.nativeEvent.text.replace(/\D/g, '');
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
        {delayedLoading && <ActivityIndicator />}
        <SpotlightButton
          text="Next"
          onPress={async () => {
            if (!signUpSchema.safeParse({ phoneNumber: `1${rawPhoneNumber}` }).success) {
              setIsInvalidPhoneNumber(true);
              return;
            }

            submitPhoneNumber(`1${rawPhoneNumber}`);
          }}
          style={{
            width: '100%',
          }}
          textStyle={{
            textAlign: 'center',
          }}
          disabled={rawPhoneNumber.length < 10}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
