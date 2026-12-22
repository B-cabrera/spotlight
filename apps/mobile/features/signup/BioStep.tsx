import { useState } from 'react';
import { View } from 'react-native';
import { BIO_MAX_LENGTH } from '@spotlight/contracts';
import { Banner } from '@/components/Banner';
import { DismissKeyboardView } from '@/components/DismissKeyboardView';
import { LabeledField } from '@/components/LabeledField';
import { LoadingScreen } from '@/components/LoadingScreen';
import { StepHeader } from '@/components/StepHeader';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useCompleteProfileMutation } from '@/fetcher/mutations/useCompleteProfileMutation';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';
import type { ProfileDetails } from './ProfileDetailsStep';

type BioStepProps = {
  details: ProfileDetails;
  /** Gets the URL a profile picture can be uploaded to. */
  next: (signedUrl: string) => void;
};

/** Saves the whole profile, with or without a bio. */
export function BioStep({ details, next }: BioStepProps) {
  const [bio, setBio] = useState('');
  const { mutate: completeProfile, error, isPending, reset } = useCompleteProfileMutation();
  const { delayedLoading } = useDelayedLoading(isPending);
  const trimmedBio = bio.trim();

  const submit = (submittedBio?: string) =>
    completeProfile(
      { ...details, bio: submittedBio },
      { onSuccess: ({ signedUrl }) => next(signedUrl) },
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
    <DismissKeyboardView className="gap-[5%]">
      <StepHeader
        title="Describe Yourself!"
        description="Tell the community about yourself in a few short words."
      />
      <LabeledField
        label="Introduce yourself with a short bio."
        multiline
        maxLength={BIO_MAX_LENGTH}
        value={bio}
        onChangeText={(text) => {
          setBio(text);
          if (error) reset();
        }}
      />
      {error && <Banner type="error" text={error.message} />}
      <View className="flex-row gap-[5%]">
        <Button className="flex-1" variant="tertiary" disabled={isPending} onPress={() => submit()}>
          <Text>Skip</Text>
        </Button>
        <Button
          className="flex-1"
          disabled={!trimmedBio || isPending}
          onPress={() => submit(trimmedBio)}
        >
          <Text>Continue</Text>
        </Button>
      </View>
    </DismissKeyboardView>
  );
}
