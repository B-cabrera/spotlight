import { View } from 'react-native';
import { UsernameDisplay } from '../../../utils/profile-utils/UsernameDisplay';
import { ProfileInfoDisplay } from '../../../utils/profile-utils/ProfileInfoDisplay';
import { BioDisplay } from '../../../utils/profile-utils/BioDisplay';
import { EditProfileModal } from '../../../utils/profile-utils/EditProfileModal';

type UpperProfileInfoProps = {
  username: string;
  supporterCount: number;
  supportingCount: number;
  pfpLink: string | null;
  bio: string | null;
  postCount: number;
  isLoadingProfile: boolean;
};
export default function UpperProfileInfo({
  username,
  supporterCount,
  supportingCount,
  pfpLink,
  postCount,
  bio,
  isLoadingProfile,
}: UpperProfileInfoProps) {
  return (
    <View style={{ display: 'flex' }}>
      <UsernameDisplay isLoading={isLoadingProfile} username={username} />
      <ProfileInfoDisplay
        isLoading={isLoadingProfile}
        pfpLink={pfpLink}
        postCount={postCount}
        supporterCount={supporterCount}
        supportingCount={supportingCount}
      />
      {bio && <BioDisplay bio={bio} />}
      <EditProfileModal
        isLoading={isLoadingProfile}
        pfpLink={pfpLink}
        prevUsername={username}
        prevBio={bio}
      />
    </View>
  );
}
