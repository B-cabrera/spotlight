import { Text, View } from 'react-native';
import { TERTIARY_COLOR } from '../../../globalStyles';
import { Avatar } from '@rneui/base';
import { SpotlightButton } from '../../../components/SpotlightButton';
import styles from './styles';

type UpperProfileInfoProps = {
  username: string;
  supporterCount: number;
  supportingCount: number;
  pfpLink: string | null;
  postCount: number;
};
export default function UpperProfileInfo({
  username,
  supporterCount,
  supportingCount,
  pfpLink,
  postCount,
}: UpperProfileInfoProps) {
  return (
    <View style={styles.rootView}>
      <View style={styles.usernameContainer}>
        <Text style={styles.usernameTextStyle}>@{username}</Text>
      </View>
      <View style={styles.infoContainer}>
        <View style={{ flex: 0 }}>
          {pfpLink ? (
            <Avatar
              size={80}
              source={{ uri: pfpLink }}
              rounded
              containerStyle={{ backgroundColor: '#424242' }}
              iconStyle={{ color: 'white', opacity: 0.5 }}
            />
          ) : (
            <Avatar
              size={80}
              icon={{ name: 'person-sharp', type: 'ionicon' }}
              rounded
              containerStyle={{ backgroundColor: '#424242' }}
              iconStyle={{ color: 'white', opacity: 0.5 }}
            />
          )}
        </View>
        <View style={styles.numbersContainer}>
          <View style={styles.individualNumberContainer}>
            <Text style={styles.numberStyle}>{postCount}</Text>
            <Text style={styles.numberDescriptionStyle}>snippets</Text>
          </View>
          <View style={styles.individualNumberContainer}>
            <Text style={styles.numberStyle}>{supporterCount}</Text>
            <Text style={styles.numberDescriptionStyle}>supporters</Text>
          </View>
          <View style={styles.individualNumberContainer}>
            <Text style={styles.numberStyle}>{supportingCount}</Text>
            <Text style={styles.numberDescriptionStyle}>supporting</Text>
          </View>
        </View>
      </View>
      <View style={{ marginTop: 20 }}>
        <SpotlightButton
          text="Edit Profile"
          textStyle={{ fontFamily: 'Montserrat', textAlign: 'center' }}
          style={{
            width: '85%',
            backgroundColor: 'transparent',
            borderWidth: 2,
            paddingVertical: 5,
            borderColor: TERTIARY_COLOR,
          }}
        />
      </View>
    </View>
  );
}
