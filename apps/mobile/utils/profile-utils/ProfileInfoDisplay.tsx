import { StyleSheet, View, Text } from 'react-native';
import { TERTIARY_COLOR } from '../../globalStyles';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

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
        {isLoading ? (
          <Skeleton className="size-20 rounded-full" />
        ) : (
          <Avatar alt="Profile picture" className="size-20">
            <AvatarImage source={{ uri: pfpLink ?? undefined }} />
            <AvatarFallback>
              <Ionicons name="person-sharp" size={40} color="white" style={{ opacity: 0.5 }} />
            </AvatarFallback>
          </Avatar>
        )}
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
    fontFamily: 'Montserrat-Bold',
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
