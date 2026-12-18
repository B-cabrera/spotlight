import { Modal, View, TouchableOpacity, Text } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import { SpotlightButton } from '../../components/SpotlightButton';
import { PRIMARY_BACKGROUND, BLACK, TERTIARY_COLOR } from '../../globalStyles';
import { useState } from 'react';
import { MultiSelectChipsInput } from '../../components/MultiSelectChipsInput';
import * as ImagePicker from 'expo-image-picker';
import { useEditProfileMutation } from '../../fetcher/mutations/useEditProfileMutation';
import { useUpdateProfilePictureMutation } from '../../fetcher/mutations/useUpdateProfilePictureMutation';
import Toast from 'react-native-toast-message';
import { EditProfileRequest, UserProfileResponse } from '@spotlight/contracts';

type EditProfileModalProps = {
  profile: UserProfileResponse;
  genrePreferences: { genre: string; isPreferred: boolean }[];
  isLoading: boolean;
};

/** Only the fields the user has touched; anything missing shows the saved profile. */
type Draft = {
  username?: string;
  bio?: string;
  pfpUri?: string;
  genres?: string[];
};

const showSaveError = (error: Error) =>
  Toast.show({ type: 'error', text1: `Failed to update profile! ${error.message}` });

export const EditProfileModal = ({
  profile,
  genrePreferences,
  isLoading,
}: EditProfileModalProps) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const { mutate: editProfile } = useEditProfileMutation();
  const { mutate: updateProfilePicture } = useUpdateProfilePictureMutation();

  const savedGenres = genrePreferences.filter((g) => g.isPreferred).map((g) => g.genre);
  const changes = getProfileChanges(profile, savedGenres, draft);
  const hasChanges = Object.keys(changes).length > 0 || draft.pfpUri !== undefined;

  const updateDraft = (fields: Draft) => setDraft((prev) => ({ ...prev, ...fields }));

  const save = () => {
    setIsEditingProfile(false);

    if (Object.keys(changes).length > 0) editProfile(changes, { onError: showSaveError });
    if (draft.pfpUri) updateProfilePicture(draft.pfpUri, { onError: showSaveError });
  };

  return (
    <>
      <View style={{ marginTop: 15, marginHorizontal: 20 }}>
        <SpotlightButton
          text={isLoading ? 'Loading profile..' : 'Edit Profile'}
          disabled={isLoading}
          textStyle={{ fontFamily: 'Montserrat', textAlign: 'center' }}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            borderWidth: 1,
            paddingVertical: 5,
            borderColor: TERTIARY_COLOR,
          }}
          onPress={() => {
            setDraft({});
            setIsEditingProfile(true);
          }}
        />
      </View>
      <Modal visible={isEditingProfile} animationType="slide" transparent>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <View
            style={{
              width: '100%',
              backgroundColor: PRIMARY_BACKGROUND,
              height: '90%',
              borderRadius: 5,
              marginTop: 'auto',
            }}
          >
            <View
              style={{
                paddingVertical: 3,
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: BLACK,
                borderBottomColor: 'white',
                borderBottomWidth: 0.2,
              }}
            >
              <SpotlightButton
                text="Close"
                textStyle={{ color: TERTIARY_COLOR }}
                onPress={() => setIsEditingProfile(false)}
                variant="justText"
              />
              <Text
                style={{
                  color: TERTIARY_COLOR,
                  fontFamily: 'Montserrat-Bold',
                  fontSize: 15,
                }}
              >
                Edit Profile
              </Text>
              <SpotlightButton
                disabled={!hasChanges}
                text="Save"
                onPress={save}
                textStyle={{ color: TERTIARY_COLOR }}
                variant="justText"
              />
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              <View style={{ alignSelf: 'center', flexDirection: 'row', gap: 10 }}>
                <Avatar alt="Profile picture" className="size-20">
                  <AvatarImage source={{ uri: draft.pfpUri ?? profile.pfpLink ?? undefined }} />
                  <AvatarFallback>
                    <Ionicons
                      name="person-sharp"
                      size={40}
                      color="white"
                      style={{ opacity: 0.5 }}
                    />
                  </AvatarFallback>
                </Avatar>
                <TouchableOpacity
                  onPress={async () => {
                    const result = await ImagePicker.launchImageLibraryAsync({
                      mediaTypes: ['images'],
                      allowsEditing: true,
                    });

                    if (!result.canceled) updateDraft({ pfpUri: result.assets[0].uri });
                  }}
                >
                  <Avatar alt="Choose a new profile picture" className="size-20">
                    <AvatarFallback>
                      <Feather name="camera" size={40} color="white" style={{ opacity: 0.5 }} />
                    </AvatarFallback>
                  </Avatar>
                </TouchableOpacity>
              </View>
              <LabeledTextInput
                label="Username"
                onTextChange={(username) => updateDraft({ username })}
                text={draft.username ?? profile.username ?? undefined}
              />
              <LabeledTextInput
                label="Bio"
                onTextChange={(bio) => updateDraft({ bio })}
                text={draft.bio ?? profile.userBio ?? undefined}
                multiline
                maxLength={102}
                numberOfLines={3}
              />
              <MultiSelectChipsInput
                placeholderText="What are your preferred genres?"
                items={genrePreferences.map(({ genre }) => ({ value: genre }))}
                selectedItems={draft.genres ?? savedGenres}
                onItemSelect={(genres) => updateDraft({ genres })}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

/** The request body for the fields that differ from the saved profile; usernames under 3 characters and empty genre lists are skipped. */
function getProfileChanges(
  profile: UserProfileResponse,
  savedGenres: string[],
  draft: Draft,
): EditProfileRequest {
  const changes: EditProfileRequest = {};

  if (
    draft.username !== undefined &&
    draft.username.length >= 3 &&
    draft.username !== profile.username
  ) {
    changes.username = draft.username;
  }

  const bio = draft.bio?.trim();
  if (bio !== undefined && bio !== (profile.userBio ?? '')) {
    changes.bio = bio;
  }

  const [firstGenre, ...otherGenres] = draft.genres ?? [];
  const genresChanged =
    draft.genres !== undefined &&
    (draft.genres.length !== savedGenres.length ||
      draft.genres.some((genre) => !savedGenres.includes(genre)));
  if (firstGenre !== undefined && genresChanged) {
    changes.genrePreferences = [firstGenre, ...otherGenres];
  }

  return changes;
}
