import { ActivityIndicator, KeyboardAvoidingView, Text, View } from 'react-native';
import { OtpInput } from 'react-native-otp-entry';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Text as UIText } from '@/components/ui/text';
import styles from './styles';
import { useVerifyOtpMutation } from '../../fetcher/mutations/useVerifyOtpMutation';
import { Banner } from '../../components/Banner';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';

const { commonStyles, verifyStepStyles, otpInputStyle } = styles;

type VerifyOtpStepProps = {
  finalizedPhoneNumber: string;
  next: () => void;
};

export default function VerifyOtpStep({ finalizedPhoneNumber, next }: VerifyOtpStepProps) {
  const [otp, setOtp] = useState('');
  const { mutate: verifyCode, error, isPending, reset } = useVerifyOtpMutation();
  const { delayedLoading } = useDelayedLoading(isPending);

  return (
    <KeyboardAvoidingView behavior="padding" style={commonStyles.rootView}>
      <View style={commonStyles.upperTextView}>
        <Text style={commonStyles.titleText}>Enter Code</Text>
        <Text style={commonStyles.descriptionText}>
          We have sent a one-time code to your phone number.
        </Text>
      </View>
      <View style={verifyStepStyles.inputView}>
        <OtpInput
          numberOfDigits={6}
          type="numeric"
          onTextChange={(code) => {
            setOtp(code);
            if (error) reset();
          }}
          theme={otpInputStyle}
        />
        <Button
          onPress={() =>
            verifyCode(
              { phoneNumber: finalizedPhoneNumber, code: otp },
              { onSuccess: () => next() },
            )
          }
          className="w-[90%]"
          disabled={otp.length < 6 || isPending}
        >
          <UIText>Next</UIText>
        </Button>
      </View>
      <View style={verifyStepStyles.errorBannerStyle}>
        {delayedLoading && <ActivityIndicator />}
        {error && <Banner text={error.message} type="error" />}
      </View>
    </KeyboardAvoidingView>
  );
}
