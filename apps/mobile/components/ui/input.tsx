import { cn } from '@/lib/utils';
import * as React from 'react';
import { TextInput, type TextInputProps } from 'react-native';

function Input({ className, ...props }: TextInputProps & React.RefAttributes<TextInput>) {
  return (
    <TextInput
      className={cn(
        'bg-input text-foreground h-8 w-full min-w-0 rounded-lg pl-2.5 font-sans text-[15px]',
        props.editable === false && 'opacity-50',
        className,
      )}
      textAlignVertical={props.multiline ? 'top' : 'center'}
      {...props}
    />
  );
}

export { Input };
