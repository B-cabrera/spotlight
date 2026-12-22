import { Pressable, View } from 'react-native';
import { cssInterop } from 'nativewind';
import { MultiSelect } from 'react-native-element-dropdown';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const StyledMultiSelect = cssInterop(MultiSelect, {
  className: 'style',
  listClassName: 'containerStyle',
  placeholderClassName: 'placeholderStyle',
  optionClassName: 'itemTextStyle',
  selectedOptionClassName: {
    target: false,
    nativeStyleToProp: { backgroundColor: 'activeColor' },
  },
});

type MultiSelectInputProps = {
  placeholder: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

export function MultiSelectInput({
  placeholder,
  options,
  selected,
  onChange,
}: MultiSelectInputProps) {
  const isEmpty = selected.length === 0;

  return (
    <View>
      {/* always takes up space, so the open list doesn't move when the last option is cleared */}
      <Pressable
        role="button"
        onPress={() => onChange([])}
        disabled={isEmpty}
        className={cn('self-start', isEmpty && 'opacity-0')}
      >
        <Text className="text-[14px]">Reset</Text>
      </Pressable>
      <StyledMultiSelect
        accessibilityLabel={placeholder}
        data={options.map((value) => ({ value }))}
        labelField="value"
        valueField="value"
        value={selected}
        onChange={onChange}
        // the field has no way to show its value while the list is open, only a placeholder
        placeholder={isEmpty ? placeholder : selected.join(', ')}
        selectedTextProps={{ numberOfLines: 1 }}
        visibleSelectedItem={false}
        maxHeight={200}
        className="h-8 rounded-lg bg-input pl-2.5"
        listClassName="rounded-lg border-0 bg-input"
        placeholderClassName="font-sans text-[13px] text-foreground"
        optionClassName="font-sans text-[13px] text-foreground"
        selectedOptionClassName="bg-card"
      />
    </View>
  );
}
