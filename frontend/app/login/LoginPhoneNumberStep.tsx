import PhoneNumberInputScreen from '../../util-screens/PhoneNumberInputScreen';
import { useLoginMutation } from '../../fetcher/mutations/useLoginMutation';

type LoginPhoneNumberStepProps = {
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export default function LoginPhoneNumberStep({ finalizePhoneNumber }: LoginPhoneNumberStepProps) {
  const { mutate: login, isPending, error, reset } = useLoginMutation();

  return (
    <PhoneNumberInputScreen
      titleText="Welcome Back!"
      descriptionText="Enter your phone number. We will send a one-time code to verify."
      onSubmit={(phoneNumber) =>
        login(phoneNumber, { onSuccess: () => finalizePhoneNumber(phoneNumber) })
      }
      isPending={isPending}
      error={error}
      onEdit={reset}
    />
  );
}
