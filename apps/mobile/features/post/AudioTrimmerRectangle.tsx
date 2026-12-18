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
      className="absolute h-full rounded-[10px] border border-foreground bg-foreground/50"
      style={{ width }}
    >
      {/* Animated.View takes no className, so the fill is a plain child */}
      <Animated.View
        style={{
          height: '100%',
          width: innerViewWidth.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', '100%'],
          }),
        }}
      >
        <View className="flex-1 rounded-[10px] bg-foreground/90" />
      </Animated.View>
    </View>
  );
}
