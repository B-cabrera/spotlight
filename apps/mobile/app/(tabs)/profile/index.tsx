import { Alert, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TERTIARY_COLOR } from '../../../globalStyles';
import UpperProfileInfo from './UpperProfileInfo';
import { useGetUserProfileQuery } from '../../../fetcher/queries/useGetUserProfileQuery';
import LowerPostsDisplay from './LowerPostsDisplay';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { SpotlightButton } from '../../../components/SpotlightButton';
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
        <SpotlightButton
          text="Log out"
          variant="justText"
          textStyle={{ color: TERTIARY_COLOR }}
          onPress={signOut}
        />
        <SpotlightButton
          text="Delete account"
          variant="justText"
          textStyle={{ color: TERTIARY_COLOR }}
          onPress={confirmDeleteAccount}
          disabled={isDeletingAccount}
        />
      </View>
      <UpperProfileInfo isLoadingProfile={isPending} profile={data} />
      <LowerPostsDisplay />
    </SafeAreaView>
  );
}
