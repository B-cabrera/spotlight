import React from 'react';
import { View, Text } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { cssInterop } from 'nativewind';
import { cn } from '@/lib/utils';

const Icon = cssInterop(AntDesign, {
  className: { target: 'style', nativeStyleToProp: { color: true } },
});

type BannerProps = {
  text: string;
  type: 'info' | 'warning' | 'error';
  withIcon?: boolean;
};

const TONES = {
  info: { border: 'border-sky', text: 'text-sky', icon: 'info-circle' },
  warning: { border: 'border-gold', text: 'text-gold', icon: 'warning' },
  error: { border: 'border-destructive', text: 'text-destructive', icon: 'close-circle' },
} as const;

export const Banner = ({ text, type, withIcon = true }: BannerProps) => {
  const tone = TONES[type];
  return (
    <View
      className={cn('flex-row items-center gap-5 rounded-lg border-2 bg-card p-2', tone.border)}
    >
      {withIcon && <Icon name={tone.icon} size={20} className={tone.text} />}
      <Text className={cn('flex-1 flex-wrap', tone.text)}>{text}</Text>
    </View>
  );
};
