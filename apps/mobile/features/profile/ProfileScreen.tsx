import { Alert, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { ErrorScreen } from '@/components/ErrorScreen';
import { Banner } from '@/components/Banner';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useDeleteAccountMutation } from '@/fetcher/mutations/useDeleteAccountMutation';
import { useGetUserProfileQuery } from '@/fetcher/queries/useGetUserProfileQuery';
import { EditProfile } from './EditProfile';
import { ProfilePostsTabs } from './ProfilePostsTabs';
import { ProfileSummary, ProfileSummarySkeleton } from './ProfileSummary';

export function ProfileScreen() {
  const profileQuery = useGetUserProfileQuery();
  const { signOut, endSession } = useAuth();
  const deleteAccount = useDeleteAccountMutation();

  const confirmDeleteAccount = () =>
    Alert.alert('Delete account?', 'This permanently deletes your profile and cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteAccount.mutate(undefined, {
            // the server already ended the session, so logging out there would fail
            onSuccess: () => void endSession(),
          }),
      },
    ]);

  return (
    <Screen>
      <View className="items-end">
        <Button variant="ghost" onPress={signOut}>
          <Text className="text-foreground">Log out</Text>
        </Button>
        <Button variant="ghost" onPress={confirmDeleteAccount} disabled={deleteAccount.isPending}>
          <Text className="text-foreground">Delete account</Text>
        </Button>
      </View>
      {deleteAccount.error && (
        <View className="px-5 pb-[10px]">
          <Banner type="error" text={`Failed to delete account! ${deleteAccount.error.message}`} />
        </View>
      )}
      {profileQuery.isPending ? (
        <>
          <ProfileSummarySkeleton />
          <ProfilePostsTabs />
        </>
      ) : profileQuery.isError ? (
        <ErrorScreen
          retryable
          titleText="Couldn't load your profile"
          error={profileQuery.error}
          retryFn={() => void profileQuery.refetch()}
          retryButtonText="Try again"
        />
      ) : (
        <>
          <ProfileSummary profile={profileQuery.data} />
          <EditProfile profile={profileQuery.data} />
          <ProfilePostsTabs />
        </>
      )}
    </Screen>
  );
}
