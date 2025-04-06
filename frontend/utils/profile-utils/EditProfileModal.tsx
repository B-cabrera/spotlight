import { Avatar } from '@rneui/base';
import { Modal, View, TouchableOpacity, Text } from 'react-native';
import { LabeledTextInput } from '../../components/LabeledTextInput';
import { SpotlightButton } from '../../components/SpotlightButton';
import { PRIMARY_BACKGROUND, BLACK, TERTIARY_COLOR } from '../../globalStyles';
import { useState } from 'react';

type EditProfileModalProps = {
  pfpLink: string | null;
  prevUsername: string;
  prevBio: string | null;
};
export const EditProfileModal = ({ pfpLink, prevBio, prevUsername }: EditProfileModalProps) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [newUsername, setNewUsername] = useState(prevUsername);
  const [newBio, setNewBio] = useState(prevBio || '');

  return (
    <>
      <View style={{ marginTop: 15, marginHorizontal: 20 }}>
        <SpotlightButton
          text="Edit Profile"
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
                onPress={() => setIsEditingProfile(false)}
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
                text="Save"
                textStyle={{ color: TERTIARY_COLOR }}
                variant="justText"
              />
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              <View style={{ alignSelf: 'center', flexDirection: 'row', gap: 10 }}>
                {pfpLink ? (
                  <Avatar
                    size={80}
                    source={{ uri: pfpLink }}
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
                <TouchableOpacity>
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
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};
