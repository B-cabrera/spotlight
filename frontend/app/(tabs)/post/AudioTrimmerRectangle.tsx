import { TERTIARY_COLOR } from '@/globalStyles';
import { useEffect } from 'react';
import { useAnimatedValue, View } from 'react-native';
import { Animated } from 'react-native';

type AudioTrimmerRectangleProps = {
  width: number;
  start: number;
  end: number;
  current: number;
};

// NOTE: might need to rethink how this thing is animated....
// it works but it is a bit choppy..... giving me a headache so will revisit later
export default function AudioTrimmerRectangle({
  width,
  start,
  end,
  current,
}: AudioTrimmerRectangleProps) {
  const innerViewWidth = useAnimatedValue(0);

  useEffect(() => {
    Animated.timing(innerViewWidth, {
      toValue: Math.min((current - start) / (end - start), 1),
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [current]);

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        borderWidth: 1,
        borderRadius: 10,
        borderColor: TERTIARY_COLOR,
        width: width,
        height: '100%',
        backgroundColor: 'rgba(227, 225, 222, 0.5)',
      }}
    >
      <Animated.View
        style={{
          height: '100%',
          width: innerViewWidth.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', '100%'],
          }),
          borderRadius: 10,
          backgroundColor: 'rgba(227, 225, 222, 0.9)',
        }}
      />
    </View>
  );
}
