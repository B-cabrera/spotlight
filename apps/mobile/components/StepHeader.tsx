import { View } from 'react-native';
import { Text } from '@/components/ui/text';

type StepHeaderProps = {
  title: string;
  description: string;
};

export function StepHeader({ title, description }: StepHeaderProps) {
  return (
    <View className="gap-12">
      <Text className="font-semibold text-[32px] tracking-[2px]">{title}</Text>
      <Text className="text-[13px] tracking-[2px]">{description}</Text>
    </View>
  );
}
