import { cn } from '@/lib/utils';
import * as React from 'react';
import { Animated, View, type ViewProps } from 'react-native';

function Skeleton({ className, ...props }: ViewProps & React.RefAttributes<View>) {
  const [opacity] = React.useState(() => new Animated.Value(0.4));

  React.useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  // NativeWind doesn't style Animated.View, so className goes on the inner View.
  return (
    <Animated.View style={{ opacity }}>
      <View className={cn('bg-muted rounded-lg', className)} {...props} />
    </Animated.View>
  );
}

export { Skeleton };
