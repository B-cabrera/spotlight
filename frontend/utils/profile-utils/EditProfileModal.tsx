import { Avatar } from '@rneui/base';
import { Modal, View, TouchableOpacity, Text } from 'react-native';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import { SpotlightButton } from '../../components/SpotlightButton';
import { PRIMARY_BACKGROUND, BLACK, TERTIARY_COLOR } from '../../globalStyles';
import { useEffect, useMemo, useState } from 'react';
import { useGetGenrePreferencesQuery } from '../../fetcher/queries/useGetGenrePreferencesQuery';
import { MultiSelectChipsInput } from '../../components/MultiSelectChipsInput';
import * as ImagePicker from 'expo-image-picker';

type EditProfileModalProps = {
  pfpLink: string | null;
  prevUsername: string;
  prevBio: string | null;
  isLoading: boolean;
};
export const EditProfileModal = ({
  pfpLink,
  prevBio,
  prevUsername,
  isLoading,
}: EditProfileModalProps) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [newUsername, setNewUsername] = useState<string>('');
  const [newBio, setNewBio] = useState<string>('');

  const { data, error, isPending } = useGetGenrePreferencesQuery();
  const [userPreferredGenres, setUserPreferredGenres] = useState<Set<string> | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const initialPreferredGenres: Set<string> = useMemo(() => {
    if (!data) return new Set();

    return new Set(data.filter((genre) => genre.isPreferred).map((genre) => genre.genre));
  }, [data]);

  useEffect(() => {
    setNewUsername(prevUsername);
    setNewBio(prevBio || '');
  }, [prevBio, prevUsername]);

  if (error) {
    return <Text style={{ color: 'red' }}>Error fetching genres</Text>;
  }
  if (isPending) {
    return <Text style={{ color: 'red' }}>Loading</Text>;
  }

  if (userPreferredGenres === null) {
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
                  setIsEditingProfile(false);
                  setImage(null);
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
                onTextChange={(updatedUsername) => setNewUsername(updatedUsername)}
                text={newUsername}
              />
              <LabeledTextInput
                label="Bio"
                onTextChange={(updatedBio) => setNewBio(updatedBio)}
                text={newBio}
                multiline
                maxLength={102}
                numberofLines={3}
              />
              <MultiSelectChipsInput
                placeholderText="What are your preferred genres?"
                items={data.map((genre) => {
                  return { value: genre.genre };
                })}
                selectedItems={Array.from(userPreferredGenres ?? [])}
                onItemSelect={(selectedItems) => setUserPreferredGenres(new Set(selectedItems))}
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

    if (userPreferredGenres.size !== initialPreferredGenres.size) {
      return true;
    }

    for (const genre of userPreferredGenres) {
      if (!initialPreferredGenres.has(genre)) {
        return true;
      }
    }
  }

  function getProfileUpdateDiff() {
    const diffs: { [key: string]: string | string[] }[] = [];

    if (newUsername.length >= 3 && newUsername !== prevUsername) {
      diffs.push({ username: newUsername });
    }

    if ((prevBio == null && newBio.trim() !== '') || (prevBio !== null && newBio !== prevBio)) {
      diffs.push({ bio: newBio.trim() });
    }

    if (isGenrePreferencesUpdated()) {
      diffs.push({ genrePreferences: Array.from(userPreferredGenres!) }); // assertion safe here bc isGenrePreferencesUpdated returns false if userPreferredGenres is null
    }

    return diffs;
  }
};
