import { ActivityIndicator, View, Text } from 'react-native';

type LoadingScreenProps = {
  mainText: string;
  descriptionText?: string;
};
export const LoadingScreen = ({ mainText, descriptionText }: LoadingScreenProps) => {
  return (
    <View className="flex-1 items-center justify-center">
      <View className="items-center gap-[20%]">
        <Text className="font-bold text-[30px] text-foreground">{mainText}</Text>
        {descriptionText && (
          <View className="w-1/2">
            <Text className="text-center font-sans text-[12px] text-foreground">
              {descriptionText}
            </Text>
          </View>
        )}
      </View>
      <ActivityIndicator size="large" />
    </View>
  );
};
