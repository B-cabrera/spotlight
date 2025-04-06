import { SafeAreaView, Text } from 'react-native';
import { globalStyles } from '../../../globalStyles';
import UpperProfileInfo from './UpperProfileInfo';
import { useGetUserProfileQuery } from '../../../fetcher/queries/useGetUserProfileQuery';
import LowerPostsDisplay from './LowerPostsDisplay';

export default function ProfileTab() {
  const { data, error, isPending } = useGetUserProfileQuery();

  if (isPending) return <Text>Loading...</Text>;
  if (error) return <Text>{error.message}</Text>;

  return (
    <SafeAreaView style={globalStyles.safeAreaView}>
      <UpperProfileInfo
        username={data.username}
        supporterCount={data.supporterCount}
        supportingCount={data.supportingCount}
        pfpLink={data.pfpLink}
        postCount={data.totalPostCount}
        bio={data.userBio}
      />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
