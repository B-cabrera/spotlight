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
};
export default function UpperProfileInfo({
  username,
  supporterCount,
  supportingCount,
  pfpLink,
  postCount,
  bio,
}: UpperProfileInfoProps) {
  return (
    <View style={{ display: 'flex' }}>
      <UsernameDisplay username={username} />
      <ProfileInfoDisplay
        pfpLink={pfpLink}
        postCount={postCount}
        supporterCount={supporterCount}
        supportingCount={supportingCount}
      />
      {bio && <BioDisplay bio={bio} />}
      <EditProfileModal pfpLink={pfpLink} prevUsername={username} prevBio={bio} />
    </View>
  );
}
