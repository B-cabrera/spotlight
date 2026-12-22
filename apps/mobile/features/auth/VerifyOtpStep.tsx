import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Banner } from '@/components/Banner';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useVerifyOtpMutation } from '@/fetcher/mutations/useVerifyOtpMutation';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';
import { CodeInput } from './CodeInput';
import { DismissKeyboardView } from '@/components/DismissKeyboardView';
import { StepHeader } from '@/components/StepHeader';

const CODE_LENGTH = 6;

type VerifyOtpStepProps = {
  phoneNumber: string;
  next: () => void;
};

export function VerifyOtpStep({ phoneNumber, next }: VerifyOtpStepProps) {
  const [code, setCode] = useState('');
  const { mutate: verifyCode, error, isPending, reset } = useVerifyOtpMutation();
  const { delayedLoading } = useDelayedLoading(isPending);

  return (
    <DismissKeyboardView>
      <StepHeader
        title="Enter Code"
        description="We have sent a one-time code to your phone number."
      />
      <View className="gap-[50px]">
        <CodeInput
          length={CODE_LENGTH}
          value={code}
          onChangeText={(value) => {
            setCode(value);
            if (error) reset();
          }}
        />
        {error && <Banner text={error.message} type="error" />}
        {delayedLoading && <ActivityIndicator />}
        <Button
          onPress={() => verifyCode({ phoneNumber, code }, { onSuccess: () => next() })}
          className="w-[90%]"
          disabled={code.length < CODE_LENGTH || isPending}
        >
          <Text>Next</Text>
        </Button>
      </View>
    </DismissKeyboardView>
  );
}
