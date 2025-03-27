import React from 'react';
import { useSignUpWithPhoneNumberMutation } from '../../fetcher/mutations/useSignUpWithPhoneNumberMutation';
import PhoneNumberInputScreen from '../../util-screens/PhoneNumberInputScreen';

type SignUpPhoneNumberStepProps = {
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export default function SignUpPhoneNumberStep({ finalizePhoneNumber }: SignUpPhoneNumberStepProps) {
  return (
    <PhoneNumberInputScreen
      titleText="Welcome"
      descriptionText="To begin, please enter your phone number. We will send a one-time code to verify."
      mutation={useSignUpWithPhoneNumberMutation}
      mutationSuccessFn={finalizePhoneNumber}
    />
  );
}
