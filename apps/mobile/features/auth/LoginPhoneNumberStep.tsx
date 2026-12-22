import { useLoginMutation } from '@/fetcher/mutations/useLoginMutation';
import { PhoneNumberStep } from './PhoneNumberStep';

type LoginPhoneNumberStepProps = {
  defaultPhoneNumber?: string;
  finalizePhoneNumber: (phoneNumber: string) => void;
};

export function LoginPhoneNumberStep({
  defaultPhoneNumber,
  finalizePhoneNumber,
}: LoginPhoneNumberStepProps) {
  const { mutate: login, isPending, error, reset } = useLoginMutation();

  return (
    <PhoneNumberStep
      title="Welcome Back!"
      description="Enter your phone number. We will send a one-time code to verify."
      defaultPhoneNumber={defaultPhoneNumber}
      onSubmit={(phoneNumber) =>
        login(phoneNumber, { onSuccess: () => finalizePhoneNumber(phoneNumber) })
      }
      isPending={isPending}
      error={error}
      onEdit={reset}
    />
  );
}
