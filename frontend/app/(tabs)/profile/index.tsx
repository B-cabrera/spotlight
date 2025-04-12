import { SafeAreaView, Text } from 'react-native';
import { globalStyles } from '../../../globalStyles';
import UpperProfileInfo from './UpperProfileInfo';
import { useGetUserProfileQuery } from '../../../fetcher/queries/useGetUserProfileQuery';
import LowerPostsDisplay from './LowerPostsDisplay';
import { useState } from 'react';

export default function ProfileTab() {
  const { data, error, isPending } = useGetUserProfileQuery();

  if (error) return <Text>{error.message}</Text>;

  return (
    <SafeAreaView style={globalStyles.safeAreaView}>
      <UpperProfileInfo
        isLoadingProfile={isPending}
        username={data?.username ?? ''}
        supporterCount={data?.supporterCount ?? 0}
        supportingCount={data?.supportingCount ?? 0}
        pfpLink={data?.pfpLink ?? ''}
        postCount={data?.totalPostCount ?? 0}
        bio={data?.userBio ?? ''}
      />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
