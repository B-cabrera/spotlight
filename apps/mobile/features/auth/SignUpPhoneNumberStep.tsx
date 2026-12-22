import { useSignUpWithPhoneNumberMutation } from '@/fetcher/mutations/useSignUpWithPhoneNumberMutation';
import { PhoneNumberStep } from './PhoneNumberStep';

type SignUpPhoneNumberStepProps = {
  defaultPhoneNumber?: string;
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export function SignUpPhoneNumberStep({
  defaultPhoneNumber,
  finalizePhoneNumber,
}: SignUpPhoneNumberStepProps) {
  const { mutate: signUp, isPending, error, reset } = useSignUpWithPhoneNumberMutation();

  return (
    <PhoneNumberStep
      title="Welcome"
      description="To begin, please enter your phone number. We will send a one-time code to verify."
      defaultPhoneNumber={defaultPhoneNumber}
      onSubmit={(phoneNumber) =>
        signUp(phoneNumber, { onSuccess: () => finalizePhoneNumber(phoneNumber) })
      }
      isPending={isPending}
      error={error}
      onEdit={reset}
    />
  );
}
