import { KeyboardAvoidingView, Text, View } from 'react-native';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import styles from './styles';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Text as UIText } from '@/components/ui/text';
import { bioSchema } from '@spotlight/contracts';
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
  const { mutate: completeProfile, error, isPending, reset } = useCompleteProfileMutation();
  const { delayedLoading } = useDelayedLoading(isPending, 300);

  const submit = (submittedBio?: string) =>
    completeProfile(
      {
        username: finalizedAccountInfo.username,
        genrePreferences: finalizedAccountInfo.genrePreferences as [string, ...string[]],
        bio: submittedBio,
        city: finalizedAccountInfo.city,
      },
      { onSuccess: ({ signedUrl }) => nextStep(signedUrl) },
    );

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
        onTextChange={(text) => {
          setBio(text);
          setValidationError('');
          if (error) reset();
        }}
        multiline
        maxLength={102}
        numberofLines={4}
        errorMessage={validationError}
      />

      <View style={{ display: 'flex', gap: '5%', flexDirection: 'row' }}>
        <Button className="flex-1" variant="tertiary" disabled={isPending} onPress={() => submit()}>
          <UIText>Skip</UIText>
        </Button>
        <Button
          disabled={bio.length === 0 || isPending}
          className="flex-1"
          onPress={() => {
            setValidationError('');
            const validationResult = bioSchema.safeParse(bio);
            if (!validationResult.success) {
              setValidationError(validationResult.error.issues[0].message);
              return;
            }

            submit(bio);
          }}
        >
          <UIText>Continue</UIText>
        </Button>
      </View>
      {error && <Banner type="error" text={error.message} withIcon />}
    </KeyboardAvoidingView>
  );
}
