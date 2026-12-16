import React, {
  Text,
  TextStyle,
  ViewStyle,
  PressableProps,
  View,
  TouchableOpacity,
} from 'react-native';
import { PRIMARY_COLOR, SECONDARY_COLOR, TERTIARY_COLOR } from '../globalStyles';
import { forwardRef } from 'react';

interface SpotlightButtonProps extends Pick<PressableProps, 'onPress' | 'onLongPress'> {
  text: string;
  onPress?: () => void;
  variant?: Variant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
}
enum VariantOptions {
  PRIMARY = 'primary',
  ALT1 = 'alt1',
  ALT2 = 'alt2',
  SECONDARY = 'secondary',
  JUST_TEXT = 'justText',
}
type Variant = `${VariantOptions}`;

export const SpotlightButton = forwardRef<View, SpotlightButtonProps>(
  (
    {
      text: label,
      onPress = () => {},
      variant = VariantOptions.PRIMARY,
      style,
      textStyle,
      disabled,
    }: SpotlightButtonProps,
    ref,
  ) => {
    const { background, text } = getColorSchemeFromVariant(variant);

    return (
      <TouchableOpacity
        disabled={disabled}
        ref={ref}
        onPress={onPress}
        style={[
          {
            backgroundColor: background,
            padding: 10,
            borderRadius: 5,
            alignSelf: 'center',
          },
          disabled && { opacity: 0.5 },
          style,
        ]}
      >
        <Text style={[{ color: text, letterSpacing: 1, fontFamily: 'Monsterrat' }, textStyle]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  },
);

function getColorSchemeFromVariant(variant: Variant): { background: string; text: string } {
  switch (variant) {
    case VariantOptions.PRIMARY:
      return {
        background: PRIMARY_COLOR,
        text: '#fff',
      };
    case VariantOptions.SECONDARY:
      return {
        background: SECONDARY_COLOR,
        text: '#fff',
      };
    case VariantOptions.ALT1:
      return {
        background: TERTIARY_COLOR,
        text: '#000',
      };
    case VariantOptions.ALT2:
      return {
        background: TERTIARY_COLOR,
        text: SECONDARY_COLOR,
      };
    case VariantOptions.JUST_TEXT:
      return {
        background: 'transparent',
        text: PRIMARY_COLOR,
      };
    default:
      return {
        background: 'yellow',
        text: 'yellow',
      };
  }
}
