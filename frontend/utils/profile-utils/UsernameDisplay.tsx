import { View, Text } from 'react-native';
import styles from '../../app/styles';
import { TERTIARY_COLOR } from '../../globalStyles';

type UsernameDisplayProps = {
  username: string | null;
  isLoading: boolean;
};
export const UsernameDisplay = ({ username, isLoading }: UsernameDisplayProps) => {
  return (
    <View
      style={{
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontFamily: 'Montserrat',
          color: TERTIARY_COLOR,
          fontSize: 20,
          textAlign: 'center',
          fontWeight: 700,
        }}
      >
        {isLoading || username == null ? '...' : `@${username}`}
      </Text>
    </View>
  );
};
