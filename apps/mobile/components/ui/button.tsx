import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Pressable } from 'react-native';

const buttonVariants = cva(
  'flex-row items-center justify-center self-center rounded-lg active:opacity-70',
  {
    variants: {
      variant: {
        default: 'bg-primary',
        secondary: 'bg-secondary',
        tertiary: 'bg-foreground',
        tertiarySecondary: 'bg-foreground',
        outline: 'border border-foreground bg-transparent',
        ghost: 'bg-transparent',
      },
      size: {
        default: 'p-2.5',
        sm: 'px-2.5 py-[5px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

const buttonTextVariants = cva('font-sans text-[14px] tracking-[1px]', {
  variants: {
    variant: {
      default: 'text-white',
      secondary: 'text-white',
      tertiary: 'text-black',
      tertiarySecondary: 'text-secondary',
      outline: 'text-white',
      ghost: 'text-primary',
    },
    size: {
      default: '',
      sm: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

type ButtonProps = React.ComponentProps<typeof Pressable> &
  React.RefAttributes<typeof Pressable> &
  VariantProps<typeof buttonVariants>;

function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <Pressable
        className={cn(props.disabled && 'opacity-50', buttonVariants({ variant, size }), className)}
        role="button"
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
