import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { completeProfileSchema, type CompleteProfileRequest } from '@spotlight/contracts';
import { LabeledField } from '@/components/LabeledField';
import { MultiSelectInput } from '@/components/MultiSelectInput';
import { StepHeader } from '@/components/StepHeader';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

export type ProfileDetails = Pick<CompleteProfileRequest, 'username' | 'genrePreferences' | 'city'>;

type ProfileDetailsStepProps = {
  genres: string[];
  defaultDetails: ProfileDetails;
  onSubmit: (details: ProfileDetails) => void;
};

export function ProfileDetailsStep({ genres, defaultDetails, onSubmit }: ProfileDetailsStepProps) {
  const [details, setDetails] = useState(defaultDetails);
  const [errors, setErrors] = useState<{ username?: string; city?: string }>({});
  const { username, genrePreferences, city } = details;

  const update = (fields: Partial<ProfileDetails>) =>
    setDetails((prev) => ({ ...prev, ...fields }));

  const submit = () => {
    const { error } = completeProfileSchema.safeParse(details);
    if (!error) {
      onSubmit(details);
      return;
    }

    const messageFor = (field: keyof ProfileDetails) =>
      error.issues.find(({ path }) => path[0] === field)?.message;
    setErrors({ username: messageFor('username'), city: messageFor('city') });
  };

  return (
    <ScrollView
      // scrolls the focused field above the keyboard; tapping outside a field closes it
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-[60px] p-[50px]"
    >
      <StepHeader
        title="Nice! Who are you?"
        description="You are now verified. Introduce yourself."
      />
      <View className="gap-5">
        <LabeledField
          label="What should we call you?"
          maxLength={30}
          value={username}
          onChangeText={(text) => update({ username: text })}
          error={errors.username}
        />
        <MultiSelectInput
          placeholder="What are your preferred genres?"
          options={genres}
          selected={genrePreferences}
          onChange={(selected) => update({ genrePreferences: selected })}
        />
        <LabeledField
          label="Rep your city! Where are you from?"
          maxLength={30}
          value={city}
          onChangeText={(text) => update({ city: text })}
          error={errors.city}
        />
      </View>
      <Button
        className="w-full"
        disabled={!username || genrePreferences.length === 0 || !city}
        onPress={submit}
      >
        <Text>Continue</Text>
      </Button>
    </ScrollView>
  );
}
