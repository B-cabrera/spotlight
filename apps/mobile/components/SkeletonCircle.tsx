import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

/**
 * A pulsing grey circle shown while something round (like a profile picture) loads.
 * Stopgap for the @rneui Skeleton until the Phase 4 component library.
 */
export const SkeletonCircle = ({ size }: { size: number }) => {
  const [opacity] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#424242',
        opacity,
      }}
    />
  );
};
