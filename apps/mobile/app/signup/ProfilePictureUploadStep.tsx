import { KeyboardAvoidingView, Text, View, TouchableOpacity } from 'react-native';
import styles from './styles';
import { SpotlightButton } from '../../components/SpotlightButton';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import Feather from '@expo/vector-icons/Feather';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUploadProfilePictureMutation } from '../../fetcher/mutations/useUploadProfilePictureMutation';
import { useDelayedLoading } from '../../hooks/useDelayedLoading';
import Toast from 'react-native-toast-message';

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
  const { mutate: uploadPfp, isPending: isUploadPending } = useUploadProfilePictureMutation();
  const { delayedLoading } = useDelayedLoading(isUploadPending);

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
        <Avatar alt="Profile picture" className="size-[300px]">
          <AvatarImage source={{ uri: image ?? undefined }} />
          <AvatarFallback>
            <Feather name="camera" size={150} color="white" style={{ opacity: 0.5 }} />
          </AvatarFallback>
        </Avatar>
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
          disabled={isUploadPending}
          onPress={next}
        />
        <SpotlightButton
          disabled={!image || isUploadPending}
          text="Continue"
          style={{ ...commonStyles.buttonTextStyle, flex: 0.5 }}
          textStyle={commonStyles.buttonTextStyle}
          onPress={() => {
            uploadPfp(
              { signedUrl, fileURI: image! },
              {
                onSuccess: () => next(),
                onError: (error) =>
                  Toast.show({
                    type: 'error',
                    text1: `Oops! ${error.message}`,
                    visibilityTime: 1200,
                  }),
              },
            );
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
