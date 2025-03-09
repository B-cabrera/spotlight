import { ActivityIndicator, KeyboardAvoidingView, Text, View } from 'react-native';
import { OtpInput } from 'react-native-otp-entry';
import { useState } from 'react';
import { SpotlightButton } from '../../components/SpotlightButton';
import styles from './styles';
import { useVerifyOtpMutation } from '../../fetcher/mutations/useVerifyOtpMutation';
import { Banner } from '../../components/Banner';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';
import { storeInfo } from '../../fetcher/storageService';

const { commonStyles, verifyStepStyles, otpInputStyle } = styles;

type VerifyOtpStepProps = {
  finalizedPhoneNumber: string;
  next: () => void;
};

export default function VerifyOtpStep({ finalizedPhoneNumber, next }: VerifyOtpStepProps) {
  const [otp, setOtp] = useState('');
  const {
    mutate: verifyCode,
    error,
    isPending,
  } = useVerifyOtpMutation(async (data) => {
    await storeInfo('userId', data!.id);
    next();
  });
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
          onTextChange={(code) => setOtp(code)}
          theme={otpInputStyle}
        />
        <SpotlightButton
          text="Next"
          onPress={() => verifyCode({ phoneNumber: finalizedPhoneNumber, code: otp })}
          style={verifyStepStyles.nextButtonStyle}
          textStyle={commonStyles.buttonTextStyle}
          disabled={otp.length < 6}
        />
      </View>
      <View style={verifyStepStyles.errorBannerStyle}>
        {delayedLoading && <ActivityIndicator />}
        {error && <Banner text={error.message} type="error" />}
      </View>
    </KeyboardAvoidingView>
  );
}
