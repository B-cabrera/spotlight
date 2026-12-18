import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text as UIText } from '@/components/ui/text';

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
    <View className="flex-1 items-center justify-center">
      <View className="items-center gap-[10%]">
        <Text className="text-center font-bold text-[30px] text-destructive">
          {props.titleText}
        </Text>
        <Text className="text-center font-sans text-[15px] text-foreground">
          Something went wrong.
        </Text>
      </View>
      <View className="w-1/2 gap-[20%]">
        <Text className="text-center font-sans text-[12px] text-foreground">
          {props.error.message}
        </Text>
        {props.retryable && (
          <Button onPress={props.retryFn}>
            <UIText>{props.retryButtonText}</UIText>
          </Button>
        )}
      </View>
    </View>
  );
};
