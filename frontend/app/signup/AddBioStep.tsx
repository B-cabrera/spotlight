import { KeyboardAvoidingView, Text, View } from 'react-native';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import styles from './styles';
import { useState } from 'react';
import { SpotlightButton } from '../../components/SpotlightButton';
import { bioSchema } from '../../../validation/user.schema';
import { useCompleteProfileMutation } from '../../fetcher/mutations/useCompleteProfileMutation';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';
import { LoadingScreen } from '../../util-screens/LoadingScreen';
import { Banner } from '../../components/Banner';

const { commonStyles } = styles;
type AddBioStepProps = {
  nextStep: (signedUrl: string) => void;
  finalizedAccountInfo: { username: string; genrePreferences: string[]; city: string };
};

export default function AddBioStep({ nextStep, finalizedAccountInfo }: AddBioStepProps) {
  const [bio, setBio] = useState('');
  const [validationError, setValidationError] = useState<string>('');
  const {
    mutate: completeProfile,
    error,
    isPending,
  } = useCompleteProfileMutation(({ signedUrl }) => {
    nextStep(signedUrl);
  });
  const { delayedLoading } = useDelayedLoading(isPending, 300);

  if (delayedLoading) {
    return (
      <LoadingScreen
        mainText="Completing Your Profile..."
        descriptionText="Submitting your details to create your profile..."
      />
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={[commonStyles.rootView, { gap: '5%' }]}>
      <View style={[commonStyles.upperTextView, { gap: '10%' }]}>
        <Text style={commonStyles.titleText}>Describe Yourself!</Text>
        <Text style={commonStyles.descriptionText}>
          Tell the community about yourself in a few short words.
        </Text>
      </View>
      <LabeledTextInput
        label="Introduce yourself with a short bio."
        onTextChange={setBio}
        multiline
        maxLength={102}
        numberofLines={4}
        errorMessage={validationError}
      />

      <View style={{ display: 'flex', gap: '5%', flexDirection: 'row' }}>
        <SpotlightButton
          text="Skip"
          style={{ ...commonStyles.buttonTextStyle, flex: 0.5 }}
          textStyle={commonStyles.buttonTextStyle}
          variant="alt1"
          onPress={() => {
            completeProfile({
              username: finalizedAccountInfo.username,
              genrePreferences: finalizedAccountInfo.genrePreferences as [string, ...string[]],
              city: finalizedAccountInfo.city,
            });
          }}
        />
        <SpotlightButton
          disabled={bio.length === 0}
          text="Continue"
          style={{ ...commonStyles.buttonTextStyle, flex: 0.5 }}
          textStyle={commonStyles.buttonTextStyle}
          onPress={() => {
            setValidationError('');
            const validationResult = bioSchema.safeParse(bio);
            if (!validationResult.success) {
              setValidationError(validationResult.error.errors[0].message);
            }

            completeProfile({
              username: finalizedAccountInfo.username,
              genrePreferences: finalizedAccountInfo.genrePreferences as [string, ...string[]],
              bio,
              city: finalizedAccountInfo.city,
            });
          }}
        />
      </View>
      {error && <Banner type="error" text={error.message} withIcon />}
    </KeyboardAvoidingView>
  );
}
