import { View, Text } from 'react-native';
import styles from '../../app/styles';
import { TERTIARY_COLOR } from '../../globalStyles';

type UsernameDisplayProps = {
  username: string;
};
export const UsernameDisplay = ({ username }: UsernameDisplayProps) => {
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
        @{username}
      </Text>
    </View>
  );
};
