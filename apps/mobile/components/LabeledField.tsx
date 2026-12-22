import { View, type TextInputProps } from 'react-native';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';

type LabeledFieldProps = Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'multiline' | 'maxLength'
> & {
  label: string;
  error?: string;
};

export function LabeledField({ label, error, multiline, ...inputProps }: LabeledFieldProps) {
  return (
    <View className="gap-[5px]">
      <Text className="text-[12px]">{label}</Text>
      <Input
        accessibilityLabel={label}
        className={multiline ? 'h-24' : undefined}
        selectionColor="black"
        autoCapitalize="none"
        autoCorrect={false}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        {...inputProps}
      />
      {error && <Text className="font-light text-[13px] text-destructive">{error}</Text>}
    </View>
  );
}
