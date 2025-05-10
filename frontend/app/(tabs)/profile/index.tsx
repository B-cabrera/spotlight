import { SafeAreaView } from 'react-native';
import { globalStyles } from '../../../globalStyles';
import UpperProfileInfo from './UpperProfileInfo';
import { useGetUserProfileQuery } from '../../../fetcher/queries/useGetUserProfileQuery';
import LowerPostsDisplay from './LowerPostsDisplay';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';

export default function ProfileTab() {
  const { data, error, isPending } = useGetUserProfileQuery();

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
      <UpperProfileInfo isLoadingProfile={isPending} userProfileData={data} />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
