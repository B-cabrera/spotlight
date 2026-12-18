import { cn } from '@/lib/utils';
import * as React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

function Screen({ className, ...props }: React.ComponentProps<typeof SafeAreaView>) {
  return <SafeAreaView className={cn('flex-1 bg-background', className)} {...props} />;
}

export { Screen };
