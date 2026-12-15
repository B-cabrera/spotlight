import { View } from 'react-native';
import { UsernameDisplay } from '../../../utils/profile-utils/UsernameDisplay';
import { ProfileInfoDisplay } from '../../../utils/profile-utils/ProfileInfoDisplay';
import { BioDisplay } from '../../../utils/profile-utils/BioDisplay';
import { EditProfileModal } from '../../../utils/profile-utils/EditProfileModal';
import { useGetGenrePreferencesQuery } from '../../../fetcher/queries/useGetGenrePreferencesQuery';
import { UserProfileResponse } from '../../../../../validation/user.schema';

type UpperProfileInfoProps = {
  profile: UserProfileResponse | undefined;
  isLoadingProfile: boolean;
};

export default function UpperProfileInfo({ isLoadingProfile, profile }: UpperProfileInfoProps) {
  const { data: genrePreferences } = useGetGenrePreferencesQuery();

  return (
    <View style={{ display: 'flex' }}>
      <UsernameDisplay isLoading={isLoadingProfile} username={profile?.username ?? null} />
      <ProfileInfoDisplay
        isLoading={isLoadingProfile}
        pfpLink={profile?.pfpLink ?? ''}
        postCount={profile?.totalPostCount ?? 0}
        supporterCount={profile?.supporterCount ?? 0}
        supportingCount={profile?.supportingCount ?? 0}
      />
      <BioDisplay bio={profile?.userBio ?? null} />

      {profile && (
        <EditProfileModal
          isLoading={isLoadingProfile}
          profile={profile}
          genrePreferences={genrePreferences ?? []}
        />
      )}
    </View>
  );
}
