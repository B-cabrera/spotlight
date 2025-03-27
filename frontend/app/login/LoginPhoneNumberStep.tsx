import React from 'react';
import { useSignUpWithPhoneNumberMutation } from '../../fetcher/mutations/useSignUpWithPhoneNumberMutation';
import PhoneNumberInputScreen from '../../util-screens/PhoneNumberInputScreen';
import { useLoginMutation } from '../../fetcher/mutations/useLoginMutation';

type LoginPhoneNumberStepProps = {
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export default function LoginPhoneNumberStep({ finalizePhoneNumber }: LoginPhoneNumberStepProps) {
  return (
    <PhoneNumberInputScreen
      titleText="Welcome Back!"
      descriptionText="Enter your phone number. We will send a one-time code to verify."
      mutation={useLoginMutation}
      mutationSuccessFn={finalizePhoneNumber}
    />
  );
}
