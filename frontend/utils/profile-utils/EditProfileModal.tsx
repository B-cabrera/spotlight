import { Avatar } from '@rneui/base';
import { Modal, View, TouchableOpacity, Text } from 'react-native';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import { SpotlightButton } from '../../components/SpotlightButton';
import { PRIMARY_BACKGROUND, BLACK, TERTIARY_COLOR } from '../../globalStyles';
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { useGetGenrePreferencesQuery } from '../../fetcher/queries/useGetGenrePreferencesQuery';
import { MultiSelectChipsInput } from '../../components/MultiSelectChipsInput';
import * as ImagePicker from 'expo-image-picker';
import { useEditProfileMutation } from '../../fetcher/mutations/useEditProfileMutation';
import { EditProfileRequest } from '../../../validation/user.schema';
import Toast from 'react-native-toast-message';
import { ProfileData } from '../../app/(tabs)/profile/UpperProfileInfo';

type EditProfileModalProps = {
  pfpLink: NonNullable<string>;
  profileData: NonNullable<ProfileData>;
  modifyProfileData: Dispatch<SetStateAction<ProfileData | undefined>>;
  isLoading: boolean;
  initialPreferredGenres: string[];
  allGenres: string[];
  optimisticUpdate: () => void;
  rollback: () => void;
  confirm: () => void;
};
export const EditProfileModal = ({
  profileData,
  modifyProfileData,
  pfpLink,
  isLoading,
  allGenres,
  initialPreferredGenres,
  optimisticUpdate,
  rollback,
  confirm,
}: EditProfileModalProps) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [prevGenres, setPrevGenres] = useState<string[]>([]);
  const [userPreferredGenres, setUserPreferredGenres] = useState<string[] | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const { mutate: editProfile, error: editProfileError } = useEditProfileMutation(() => {
    setPrevGenres(userPreferredGenres ?? []);
    confirm();
  });

  useEffect(() => {
    if (editProfileError) {
      Toast.show({
        type: 'error',
        text1: `Failed to update profile! ${editProfileError.message}`,
      });
      rollback();
    }
  }, [editProfileError]);

  useEffect(() => {
    if (initialPreferredGenres) setPrevGenres(initialPreferredGenres);
  }, []);

  if (userPreferredGenres === null && initialPreferredGenres.length != 0) {
    setUserPreferredGenres(initialPreferredGenres);
  }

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
          onPress={() => setIsEditingProfile(true)}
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
                onPress={() => {
                  rollback();
                  setImage(null);
                  setIsEditingProfile(false);
                }}
                variant="justText"
              />
              <Text
                style={{
                  color: TERTIARY_COLOR,
                  fontFamily: 'Montserrat',
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                Edit Profile
              </Text>
              <SpotlightButton
                disabled={image === null && getProfileUpdateDiff().length === 0}
                text="Save"
                onPress={updateProfile}
                textStyle={{ color: TERTIARY_COLOR }}
                variant="justText"
              />
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              <View style={{ alignSelf: 'center', flexDirection: 'row', gap: 10 }}>
                {pfpLink || image ? (
                  <Avatar
                    size={80}
                    source={{ uri: image ?? pfpLink! }}
                    rounded
                    containerStyle={{ backgroundColor: '#424242' }}
                    iconStyle={{ color: 'white', opacity: 0.5 }}
                  />
                ) : (
                  <Avatar
                    size={80}
                    icon={{ name: 'person-sharp', type: 'ionicon' }}
                    rounded
                    containerStyle={{ backgroundColor: '#424242' }}
                    iconStyle={{ color: 'white', opacity: 0.5 }}
                  />
                )}
                <TouchableOpacity
                  onPress={async () => {
                    const result = await ImagePicker.launchImageLibraryAsync({
                      mediaTypes: ['images'],
                      allowsEditing: true,
                    });

                    if (!result.canceled) {
                      setImage(result.assets[0].uri);
                    }
                  }}
                >
                  <Avatar
                    size={80}
                    icon={{ name: 'camera', type: 'feather' }}
                    rounded
                    containerStyle={{ backgroundColor: '#424242' }}
                    iconStyle={{ color: 'white', opacity: 0.5 }}
                  />
                </TouchableOpacity>
              </View>
              <LabeledTextInput
                label="Username"
                onTextChange={(updatedUsername) =>
                  modifyProfileData((prev) => {
                    return { ...prev, currentUsername: updatedUsername } as ProfileData;
                  })
                }
                text={profileData.currentUsername ?? undefined}
              />
              <LabeledTextInput
                label="Bio"
                onTextChange={(updatedBio) =>
                  modifyProfileData((prev) => {
                    return { ...prev, currentBio: updatedBio } as ProfileData;
                  })
                }
                text={profileData.currentBio ?? undefined}
                multiline
                maxLength={102}
                numberofLines={3}
              />
              <MultiSelectChipsInput
                placeholderText="What are your preferred genres?"
                items={allGenres.map((genre) => {
                  return { value: genre };
                })}
                selectedItems={Array.from(userPreferredGenres ?? [])}
                onItemSelect={(selectedItems) => setUserPreferredGenres(selectedItems)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );

  function isGenrePreferencesUpdated() {
    if (userPreferredGenres === null) {
      return false;
    }

    if (userPreferredGenres.length !== 0 && userPreferredGenres.length !== prevGenres.length) {
      return true;
    }

    for (const genre of userPreferredGenres) {
      if (!prevGenres.includes(genre)) {
        return true;
      }
    }
  }

  function getProfileUpdateDiff() {
    const diffs: { [key: string]: string | [string, ...string[]] }[] = [];

    if (
      profileData.currentUsername.length >= 3 &&
      profileData.currentUsername !== profileData.prevUsername
    ) {
      diffs.push({ username: profileData.currentUsername });
    }

    if (
      (profileData.prevBio == null && profileData.currentBio?.trim() !== '') ||
      (profileData.prevBio !== null && profileData.currentBio !== profileData.prevBio)
    ) {
      diffs.push({ bio: profileData.currentBio?.trim() ?? '' });
    }

    if (isGenrePreferencesUpdated()) {
      diffs.push({ genrePreferences: Array.from(userPreferredGenres!) as [string, ...string[]] }); // assertion safe here bc isGenrePreferencesUpdated returns false if userPreferredGenres is null
    }

    return diffs;
  }

  function updateProfile() {
    setIsEditingProfile(false);

    const updatedFields = getProfileUpdateDiff();

    if (updatedFields.length > 0) {
      const typedValues: {
        username?: string;
        bio?: string;
        genrePreferences?: [string, ...string[]];
      } = {};
      updatedFields.forEach((field) => {
        if (field.username) typedValues.username = field.username as string;
        if (field.bio !== undefined) typedValues.bio = field.bio as string;
        if (field.genrePreferences)
          typedValues.genrePreferences = field.genrePreferences as [string, ...string[]];
      });

      editProfile(typedValues);
      optimisticUpdate();
    }
  }
};
