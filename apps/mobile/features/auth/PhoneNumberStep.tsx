import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Banner } from '@/components/Banner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';
import { DismissKeyboardView } from '@/components/DismissKeyboardView';
import { StepHeader } from '@/components/StepHeader';
import {
  formatNationalDigits,
  fromApiPhoneNumber,
  isCompletePhoneNumber,
  isValidPhoneNumber,
  toApiPhoneNumber,
  toNationalDigits,
} from './phoneNumber';

type PhoneNumberStepProps = {
  title: string;
  description: string;
  /** In the API's format, e.g. when coming back from the code step. */
  defaultPhoneNumber?: string;
  onSubmit: (phoneNumber: string) => void;
  isPending: boolean;
  error: Error | null;
  /** Called when the number is edited, e.g. to clear a previous submit error. */
  onEdit: () => void;
};

export function PhoneNumberStep({
  title,
  description,
  defaultPhoneNumber = '',
  onSubmit,
  isPending,
  error,
  onEdit,
}: PhoneNumberStepProps) {
  const [digits, setDigits] = useState(() => fromApiPhoneNumber(defaultPhoneNumber));
  const [isInvalid, setIsInvalid] = useState(false);
  const { delayedLoading } = useDelayedLoading(isPending, 500);

  const submit = () => {
    if (!isValidPhoneNumber(digits)) {
      setIsInvalid(true);
      return;
    }
    onSubmit(toApiPhoneNumber(digits));
  };

  return (
    <DismissKeyboardView>
      <StepHeader title={title} description={description} />
      <View className="gap-[50px]">
        <View className="flex-row items-center">
          <Text className="mr-2 font-light text-[26px]">+1</Text>
          <Input
            accessibilityLabel="Phone number"
            keyboardType="number-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            value={formatNationalDigits(digits)}
            onChangeText={(text) => {
              if (error) onEdit();
              setIsInvalid(false);
              setDigits(toNationalDigits(text));
            }}
            className="h-auto w-auto flex-[0.9] rounded-none border-b-2 border-card bg-transparent pl-2 font-light text-[26px] tracking-[2px]"
          />
        </View>
        {isInvalid && <Banner text="Invalid phone number." type="error" />}
        {error && <Banner text={error.message} type="error" />}
        {delayedLoading && <ActivityIndicator />}
        <Button
          onPress={submit}
          className="w-full"
          disabled={!isCompletePhoneNumber(digits) || isPending}
        >
          <Text>Next</Text>
        </Button>
      </View>
    </DismissKeyboardView>
  );
}
