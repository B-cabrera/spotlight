import { useState } from 'react';
import { Pressable, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Banner } from '@/components/Banner';
import { FeatherIcon } from '@/components/icons';
import { StepHeader } from '@/components/StepHeader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useUploadProfilePictureMutation } from '@/fetcher/mutations/useUploadProfilePictureMutation';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';

type ProfilePictureStepProps = {
  signedUrl: string;
  next: () => void;
};

export function ProfilePictureStep({ signedUrl, next }: ProfilePictureStepProps) {
  const [pictureUri, setPictureUri] = useState<string | null>(null);
  const { mutate: uploadPicture, error, isPending, reset } = useUploadProfilePictureMutation();
  const { delayedLoading } = useDelayedLoading(isPending);

  const pickPicture = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
    });
    if (result.canceled) return;

    reset();
    setPictureUri(result.assets[0].uri);
  };

  return (
    <View className="flex-1 gap-[5%] p-[50px]">
      <StepHeader
        title="Upload a profile picture!"
        description="Complete and personalize your profile by uploading a profile picture!"
      />
      <View className="items-center gap-5">
        <Avatar alt="Profile picture" className="size-[300px]">
          <AvatarImage source={{ uri: pictureUri ?? undefined }} />
          <AvatarFallback>
            <FeatherIcon name="camera" size={150} className="text-white opacity-50" />
          </AvatarFallback>
        </Avatar>
        <Pressable role="button" onPress={pickPicture} disabled={isPending}>
          <Text className="text-white underline">
            {delayedLoading ? 'Uploading...' : 'Upload profile picture'}
          </Text>
        </Pressable>
      </View>
      {error && <Banner type="error" text={error.message} />}
      <View className="flex-row gap-[5%]">
        <Button className="flex-1" variant="tertiary" disabled={isPending} onPress={next}>
          <Text>Skip</Text>
        </Button>
        <Button
          className="flex-1"
          disabled={!pictureUri || isPending}
          onPress={() =>
            pictureUri && uploadPicture({ signedUrl, fileURI: pictureUri }, { onSuccess: next })
          }
        >
          <Text>Continue</Text>
        </Button>
      </View>
    </View>
  );
}
