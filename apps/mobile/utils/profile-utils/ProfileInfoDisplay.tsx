import { StyleSheet, View, Text } from 'react-native';
import { TERTIARY_COLOR } from '../../globalStyles';
import { Avatar } from '../../components/Avatar';
import { SkeletonCircle } from '../../components/SkeletonCircle';

type ProfileInfoDisplayProps = {
  isLoading: boolean;
  pfpLink: string | null;
  postCount: number;
  supporterCount: number;
  supportingCount: number;
};
export const ProfileInfoDisplay = ({
  isLoading,
  pfpLink,
  postCount,
  supporterCount,
  supportingCount,
}: ProfileInfoDisplayProps) => {
  return (
    <View style={styles.infoContainer}>
      <View style={{ flex: 0 }}>
        {isLoading ? <SkeletonCircle size={80} /> : <Avatar size={80} uri={pfpLink} />}
      </View>
      {!isLoading && (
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
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  numberStyle: {
    fontFamily: 'Montserrat',
    fontWeight: 900,
    color: TERTIARY_COLOR,
    fontSize: 16,
  },
  numberDescriptionStyle: {
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
    fontSize: 13,
  },
  numbersContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  infoContainer: {
    display: 'flex',
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  individualNumberContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  },
});
