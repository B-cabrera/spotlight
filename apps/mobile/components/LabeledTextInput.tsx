import { View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { BLACK } from '../globalStyles';

type LabeledTextInputProps = {
  label: string;
  maxLength?: number;
  onTextChange: (text: string) => void;
  multiline?: boolean;
  numberOfLines?: number;
  errorMessage?: string;
  text?: string;
};

const LINE_HEIGHT = 32;

export const LabeledTextInput = ({
  label,
  maxLength,
  onTextChange,
  multiline,
  numberOfLines = 1,
  errorMessage,
  text,
}: LabeledTextInputProps) => {
  return (
    <View className="gap-[5px]">
      <Text className="text-[12px]">{label}</Text>
      <Input
        style={multiline ? { height: numberOfLines * LINE_HEIGHT } : undefined}
        selectionColor={BLACK}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onTextChange}
        maxLength={maxLength}
        multiline={multiline}
        numberOfLines={numberOfLines}
        value={text}
      />
      {errorMessage && (
        <Text className="text-destructive font-light text-[13px]">{errorMessage}</Text>
      )}
    </View>
  );
};
