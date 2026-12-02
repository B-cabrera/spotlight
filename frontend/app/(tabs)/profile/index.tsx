import { SafeAreaView, View } from 'react-native';
import { globalStyles, TERTIARY_COLOR } from '../../../globalStyles';
import UpperProfileInfo from './UpperProfileInfo';
import { useGetUserProfileQuery } from '../../../fetcher/queries/useGetUserProfileQuery';
import LowerPostsDisplay from './LowerPostsDisplay';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { SpotlightButton } from '../../../components/SpotlightButton';
import { useAuth } from '../../../auth/AuthProvider';

export default function ProfileTab() {
  const { data, error, isPending } = useGetUserProfileQuery();
  const { signOut } = useAuth();

  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: `Failed to load profile! ${error.message}`,
      });
    }
  }, [error]);

  return (
    <SafeAreaView style={globalStyles.safeAreaView}>
      <View style={{ alignItems: 'flex-end' }}>
        <SpotlightButton
          text="Log out"
          variant="justText"
          textStyle={{ color: TERTIARY_COLOR }}
          onPress={signOut}
        />
      </View>
      <UpperProfileInfo isLoadingProfile={isPending} userProfileData={data} />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
