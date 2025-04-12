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
      <UpperProfileInfo
        isLoadingProfile={isPending}
        username={data?.username ?? ''}
        supporterCount={data?.supporterCount ?? 0}
        supportingCount={data?.supportingCount ?? 0}
        pfpLink={data?.pfpLink ?? null}
        postCount={data?.totalPostCount ?? 0}
        bio={data?.userBio ?? null}
      />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
