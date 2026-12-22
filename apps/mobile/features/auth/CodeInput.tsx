import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type CodeInputProps = {
  length: number;
  value: string;
  onChangeText: (code: string) => void;
};

/** One box per digit over a hidden input, so paste and SMS autofill still work. */
export function CodeInput({ length, value, onChangeText }: CodeInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const focusedIndex = isFocused ? Math.min(value.length, length - 1) : -1;

  return (
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      className="flex-row gap-[9px] self-center px-5"
    >
      {Array.from({ length }, (_, index) => {
        const digit = value[index];
        return (
          <View
            key={index}
            className={cn(
              'h-[54px] w-[50px] items-center justify-center rounded-lg bg-card',
              digit && 'bg-muted',
            )}
          >
            {digit ? (
              <Text className="font-semibold text-[15px] text-white">{digit}</Text>
            ) : (
              index === focusedIndex && <BlinkingCursor />
            )}
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        accessibilityLabel="Verification code"
        value={value}
        onChangeText={(text) => onChangeText(text.replace(/\D/g, '').slice(0, length))}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        caretHidden
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        // iOS can skip code autofill for a fully transparent input
        className="absolute inset-0 text-transparent opacity-[0.02]"
      />
    </Pressable>
  );
}

function BlinkingCursor() {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0, duration: 350, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
    );
    blink.start();
    return () => blink.stop();
  }, [opacity]);

  return (
    <Animated.View style={{ opacity }}>
      <View className="h-[30px] w-0.5 bg-primary" />
    </Animated.View>
  );
}
