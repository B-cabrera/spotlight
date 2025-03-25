import { KeyboardAvoidingView, Text, View, Image, Pressable, TouchableOpacity } from 'react-native';
import styles from './styles';
import { SpotlightButton } from '../../components/SpotlightButton';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Avatar } from '@rneui/themed';
import { useUploadProfilePictureMutation } from '../../fetcher/mutations/useUploadProfilePictureMutation';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';
import Toast from 'react-native-toast-message';
import { useConfirmProfilePictureMutation } from '../../fetcher/mutations/useConfirmProfilePictureMutation';

type ProfilePictureUploadStepProps = {
  next: () => void;
  signedUrl: string;
};

const { commonStyles } = styles;
export default function ProfilePictureUploadStep({
  next,
  signedUrl,
}: ProfilePictureUploadStepProps) {
  const [image, setImage] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState<string | null>(null);
  const {
    mutate: confirmUpload,
    error: confirmationFailure,
    isPending: isConfirmationPending,
  } = useConfirmProfilePictureMutation(next);
  const {
    mutate: uploadPfp,
    error,
    isPending: isUploadPending,
  } = useUploadProfilePictureMutation(({ Key: fileKey }) => {
    setFileKey(fileKey);
    confirmUpload({ fileKey });
  });
  const { delayedLoading } = useDelayedLoading(isUploadPending || isConfirmationPending, 200);

  useEffect(() => {
    if (error || confirmationFailure) {
      Toast.show({
        type: 'error',
        text1: `Oops! ${error ? error.message : confirmationFailure}`,
        visibilityTime: 1200,
      });
    }
  }, [error, confirmationFailure]);

  return (
    <KeyboardAvoidingView behavior="padding" style={[commonStyles.rootView, { gap: '5%' }]}>
      <View style={[commonStyles.upperTextView, { gap: '5%' }]}>
        <Text style={commonStyles.titleText}>Upload a profile picture!</Text>
        <Text style={commonStyles.descriptionText}>
          Complete and personalize your profile by uploading a profile picture!
        </Text>
      </View>
      <View
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10%',
        }}
      >
        {image ? (
          <Avatar size={300} source={{ uri: image }} rounded />
        ) : (
          <Avatar
            size={300}
            icon={{ name: 'camera', type: 'feather' }}
            rounded
            containerStyle={{ backgroundColor: '#424242' }}
            iconStyle={{ color: 'white', opacity: 0.5 }}
          />
        )}
        {delayedLoading ? (
          <Text
            style={{
              color: 'white',
              fontFamily: 'Montserrat',
            }}
          >
            Uploading...
          </Text>
        ) : (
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
            <Text
              style={{
                color: 'white',
                textDecorationLine: 'underline',
                fontFamily: 'Montserrat',
              }}
            >
              Upload profile picture
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ display: 'flex', gap: '5%', flexDirection: 'row' }}>
        <SpotlightButton
          text="Skip"
          style={{ ...commonStyles.buttonTextStyle, flex: 0.5 }}
          textStyle={commonStyles.buttonTextStyle}
          variant="alt1"
          onPress={next}
        />
        <SpotlightButton
          disabled={!image}
          text="Continue"
          style={{ ...commonStyles.buttonTextStyle, flex: 0.5 }}
          textStyle={commonStyles.buttonTextStyle}
          onPress={() => {
            if (fileKey) {
              // don't upload again, just confirm
              confirmUpload({ fileKey });
              return;
            }

            uploadPfp({ signedUrl, fileURI: image! });
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
