import { Alert, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UpperProfileInfo from './UpperProfileInfo';
import { useGetUserProfileQuery } from '../../../fetcher/queries/useGetUserProfileQuery';
import LowerPostsDisplay from './LowerPostsDisplay';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useAuth } from '../../../auth/AuthProvider';
import { useDeleteAccountMutation } from '../../../fetcher/mutations/useDeleteAccountMutation';

export default function ProfileTab() {
  const { data, error, isPending } = useGetUserProfileQuery();
  const { signOut, endSession } = useAuth();
  const { mutate: deleteAccount, isPending: isDeletingAccount } = useDeleteAccountMutation();

  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: `Failed to load profile! ${error.message}`,
      });
    }
  }, [error]);

  const confirmDeleteAccount = () =>
    Alert.alert('Delete account?', 'This permanently deletes your profile and cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteAccount(undefined, {
            // the server already ended the session, so logging out there would fail
            onSuccess: () => void endSession(),
            onError: (deleteError) =>
              Toast.show({
                type: 'error',
                text1: `Failed to delete account! ${deleteError.message}`,
              }),
          }),
      },
    ]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View style={{ alignItems: 'flex-end' }}>
        <Button variant="ghost" onPress={signOut}>
          <Text className="text-foreground">Log out</Text>
        </Button>
        <Button variant="ghost" onPress={confirmDeleteAccount} disabled={isDeletingAccount}>
          <Text className="text-foreground">Delete account</Text>
        </Button>
      </View>
      <UpperProfileInfo isLoadingProfile={isPending} profile={data} />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
