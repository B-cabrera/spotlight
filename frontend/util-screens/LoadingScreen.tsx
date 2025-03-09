import { ActivityIndicator, View, Text } from 'react-native';
import { TERTIARY_COLOR } from '../globalStyles';

type LoadingScreenProps = {
  mainText: string;
  descriptionText?: string;
};
export const LoadingScreen = ({ mainText, descriptionText }: LoadingScreenProps) => {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20%',
        }}
      >
        <Text
          style={{
            fontSize: 30,
            color: TERTIARY_COLOR,
            fontFamily: 'Montserrat',
            fontWeight: 800,
          }}
        >
          {mainText}
        </Text>
        {descriptionText && (
          <View style={{ width: '50%' }}>
            <Text
              style={{
                fontSize: 12,
                color: TERTIARY_COLOR,
                fontFamily: 'Montserrat',
                fontWeight: 400,
                textAlign: 'center',
              }}
            >
              {descriptionText}
            </Text>
          </View>
        )}
      </View>
      <ActivityIndicator size="large" />
    </View>
  );
};
