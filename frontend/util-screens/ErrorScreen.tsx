import { ActivityIndicator, Text, View } from 'react-native';
import { TERTIARY_COLOR } from '../globalStyles';
import { SpotlightButton } from '../components/SpotlightButton';

type ErrorScreenProps =
  | {
      retryable: false;
      titleText: string;
      error: Error;
    }
  | {
      retryable: true;
      titleText: string;
      error: Error;
      retryFn: () => void;
      retryButtonText: string;
    };
export const ErrorScreen = (props: ErrorScreenProps) => {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10%',
        }}
      >
        <Text
          style={{
            fontSize: 30,
            color: '#FF6347',
            fontFamily: 'Montserrat',
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          {props.titleText}
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: TERTIARY_COLOR,
            fontFamily: 'Montserrat',
            fontWeight: 400,
            textAlign: 'center',
          }}
        >
          Something went wrong.
        </Text>
      </View>
      <View style={{ width: '50%', gap: '20%' }}>
        <Text
          style={{
            fontSize: 12,
            color: TERTIARY_COLOR,
            fontFamily: 'Montserrat',
            fontWeight: 400,
            textAlign: 'center',
          }}
        >
          {props.error.message}
        </Text>
        {props.retryable && (
          <SpotlightButton text={props.retryButtonText} onPress={props.retryFn} />
        )}
      </View>
    </View>
  );
};

<SpotlightButton text="testing" />;
