import { Keyboard, KeyboardAvoidingView, Pressable, type ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

/** A step body that stays above the keyboard and closes it when tapped outside an input. */
export function DismissKeyboardView({ className, children, ...props }: ViewProps) {
  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1">
      <Pressable
        accessible={false}
        onPress={Keyboard.dismiss}
        testID="dismiss-keyboard"
        className={cn('flex-1 gap-[10%] p-[50px]', className)}
        {...props}
      >
        {children}
      </Pressable>
    </KeyboardAvoidingView>
  );
}
