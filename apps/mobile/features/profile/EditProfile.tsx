import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { GenrePreferencesResponse, UserProfileResponse } from '@spotlight/contracts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Banner } from '@/components/Banner';
import { MultiSelectChipsInput } from '@/components/MultiSelectChipsInput';
import { useEditProfileMutation } from '@/fetcher/mutations/useEditProfileMutation';
import { useUpdateProfilePictureMutation } from '@/fetcher/mutations/useUpdateProfilePictureMutation';
import { useGetGenrePreferencesQuery } from '@/fetcher/queries/useGetGenrePreferencesQuery';
import { FeatherIcon, IonIcon } from './icons';
import { LabeledField } from './LabeledField';
import {
  draftFromProfile,
  getProfileChanges,
  validateProfileChanges,
  type ProfileDraft,
} from './profileDraft';

/** The Edit Profile button and the modal form it opens. */
export function EditProfile({ profile }: { profile: UserProfileResponse }) {
  const preferencesQuery = useGetGenrePreferencesQuery();
  // without saved genres the form can still edit the other fields
  const genrePreferences = preferencesQuery.isError ? [] : preferencesQuery.data;
  const [isOpen, setIsOpen] = useState(false);
  // a new key per opening remounts the form, so each opening starts from the saved profile
  const [openCount, setOpenCount] = useState(0);

  const open = () => {
    setOpenCount((count) => count + 1);
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);

  return (
    <>
      <View className="mx-5 mt-[15px]">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          disabled={!genrePreferences}
          onPress={open}
        >
          <Text>{genrePreferences ? 'Edit Profile' : 'Loading profile..'}</Text>
        </Button>
      </View>
      {genrePreferences && (
        <Modal visible={isOpen} animationType="slide" transparent onRequestClose={close}>
          <View className="flex-1 items-center">
            <View className="mt-auto h-[90%] w-full rounded-lg bg-background">
              <EditProfileForm
                key={openCount}
                onClose={close}
                profile={profile}
                genrePreferences={genrePreferences}
              />
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

type EditProfileFormProps = {
  onClose: () => void;
  profile: UserProfileResponse;
  genrePreferences: GenrePreferencesResponse;
};

function EditProfileForm({ onClose, profile, genrePreferences }: EditProfileFormProps) {
  const [draft, setDraft] = useState(() => draftFromProfile(profile, genrePreferences));
  const editProfile = useEditProfileMutation();
  const updatePicture = useUpdateProfilePictureMutation();

  const changes = getProfileChanges(profile, genrePreferences, draft);
  const errors = validateProfileChanges(changes);
  const hasFieldChanges = Object.keys(changes).length > 0;
  const isSaving = editProfile.isPending || updatePicture.isPending;
  const canSave = (hasFieldChanges || draft.pfpUri !== null) && !errors && !isSaving;
  const saveError = editProfile.error ?? updatePicture.error;

  const updateDraft = (fields: Partial<ProfileDraft>) =>
    setDraft((prev) => ({ ...prev, ...fields }));

  const pickPicture = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
    });
    if (!result.canceled) updateDraft({ pfpUri: result.assets[0].uri });
  };

  const save = async () => {
    try {
      await Promise.all([
        hasFieldChanges && editProfile.mutateAsync(changes),
        draft.pfpUri && updatePicture.mutateAsync(draft.pfpUri),
      ]);
      onClose();
    } catch {
      // shown through the mutation's error
    }
  };

  return (
    <>
      <View className="flex-row items-center justify-between border-b-hairline border-white bg-card py-[3px]">
        <Button onPress={onClose} variant="ghost">
          <Text className="text-foreground">Close</Text>
        </Button>
        <Text className="font-bold text-[15px]">Edit Profile</Text>
        <Button disabled={!canSave} onPress={save} variant="ghost">
          <Text className="text-foreground">{isSaving ? 'Saving..' : 'Save'}</Text>
        </Button>
      </View>
      <View className="gap-[10px] p-5">
        {saveError && (
          <Banner type="error" text={`Failed to update profile! ${saveError.message}`} />
        )}
        <View className="flex-row gap-[10px] self-center">
          <Avatar alt="Profile picture" className="size-20">
            <AvatarImage source={{ uri: draft.pfpUri ?? profile.pfpLink ?? undefined }} />
            <AvatarFallback>
              <IonIcon name="person-sharp" size={40} className="text-white opacity-50" />
            </AvatarFallback>
          </Avatar>
          <Pressable
            role="button"
            accessibilityLabel="Choose a new profile picture"
            className="active:opacity-70"
            onPress={pickPicture}
          >
            <Avatar alt="Choose a new profile picture" className="size-20">
              <AvatarFallback>
                <FeatherIcon name="camera" size={40} className="text-white opacity-50" />
              </AvatarFallback>
            </Avatar>
          </Pressable>
        </View>
        <LabeledField
          label="Username"
          value={draft.username}
          onChangeText={(username) => updateDraft({ username })}
          error={errors?.username}
        />
        <LabeledField
          label="Bio"
          value={draft.bio}
          onChangeText={(bio) => updateDraft({ bio })}
          error={errors?.bio}
          multiline
        />
        <MultiSelectChipsInput
          placeholderText="What are your preferred genres?"
          items={genrePreferences.map(({ genre }) => ({ value: genre }))}
          selectedItems={draft.genres}
          onItemSelect={(genres) => updateDraft({ genres })}
        />
        {errors?.genrePreferences && (
          <Text className="font-light text-[13px] text-destructive">{errors.genrePreferences}</Text>
        )}
      </View>
    </>
  );
}
