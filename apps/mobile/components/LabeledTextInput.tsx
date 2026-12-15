import { View, Text, TextInput } from 'react-native';
import { BLACK, TERTIARY_COLOR } from '../globalStyles';

type LabeledTextInputProps = {
  label: string;
  maxLength?: number;
  onTextChange: (text: string) => void;
  multiline?: boolean;
  numberofLines?: number;
  errorMessage?: string;
  text?: string;
};

export const LabeledTextInput = ({
  label,
  maxLength,
  onTextChange,
  multiline,
  numberofLines,
  errorMessage,
  text,
}: LabeledTextInputProps) => {
  return (
    <View
      style={{
        gap: 5,
      }}
    >
      <Text
        style={{ color: TERTIARY_COLOR, fontFamily: 'Montserrat', fontSize: 12, fontWeight: 400 }}
      >
        {label}
      </Text>
      <TextInput
        style={{
          backgroundColor: '#424242',
          height: multiline ? numberofLines! * 32 : 32,
          borderRadius: 5,
          color: TERTIARY_COLOR,
          fontFamily: 'Montserrat',
          fontSize: 15,
          fontWeight: 400,
          paddingLeft: 10,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
        selectionColor={BLACK}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onTextChange}
        maxLength={maxLength}
        multiline={multiline}
        numberOfLines={numberofLines}
        value={text}
      />
      {errorMessage && (
        <Text
          style={{
            color: '#FF6347',
            fontFamily: 'Montserrat',
            fontSize: 13,
            fontWeight: 300,
          }}
        >
          {errorMessage}
        </Text>
      )}
    </View>
  );
};
