import { useSignUpWithPhoneNumberMutation } from '../../fetcher/mutations/useSignUpWithPhoneNumberMutation';
import PhoneNumberInputScreen from '../../util-screens/PhoneNumberInputScreen';

type SignUpPhoneNumberStepProps = {
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export default function SignUpPhoneNumberStep({ finalizePhoneNumber }: SignUpPhoneNumberStepProps) {
  const { mutate: signUp, isPending, error, reset } = useSignUpWithPhoneNumberMutation();

  return (
    <PhoneNumberInputScreen
      titleText="Welcome"
      descriptionText="To begin, please enter your phone number. We will send a one-time code to verify."
      onSubmit={(phoneNumber) =>
        signUp(phoneNumber, { onSuccess: () => finalizePhoneNumber(phoneNumber) })
      }
      isPending={isPending}
      error={error}
      onEdit={reset}
    />
  );
}
