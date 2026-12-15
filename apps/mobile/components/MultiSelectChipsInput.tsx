import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { MultiSelect } from 'react-native-element-dropdown';
import { BLACK, TERTIARY_COLOR } from '../globalStyles';

type MultiSelectChipsInputProps = {
  items: { value: string }[];
  placeholderText: string;
  showSelectedItems?: boolean;
  onItemSelect: (items: string[]) => void;
  selectedItems: string[];
};
export const MultiSelectChipsInput = ({
  items,
  placeholderText,
  showSelectedItems,
  onItemSelect,
  selectedItems,
}: MultiSelectChipsInputProps) => {
  return (
    <View>
      {selectedItems.length > 0 && (
        <TouchableOpacity onPress={() => onItemSelect([])}>
          <Text
            style={{
              color: TERTIARY_COLOR,
            }}
          >
            Reset
          </Text>
        </TouchableOpacity>
      )}
      <MultiSelect
        data={items}
        value={selectedItems}
        labelField={'value'}
        onChange={(items) => onItemSelect(items)}
        style={{
          backgroundColor: '#424242',
          height: 32,
          borderRadius: 5,
          paddingLeft: 10,
        }}
        placeholder={placeholderText}
        placeholderStyle={{
          color: TERTIARY_COLOR,
          fontSize: 13,
          fontWeight: 400,
        }}
        containerStyle={{
          backgroundColor: '#424242',
          borderRadius: 5,
          borderWidth: 0,
        }}
        itemTextStyle={{
          color: TERTIARY_COLOR,
          fontSize: 13,
          fontWeight: 400,
        }}
        selectedStyle={{
          backgroundColor: BLACK,
          borderWidth: 0,
          borderRadius: 5,
          paddingHorizontal: 20,
        }}
        renderSelectedItem={(item) => {
          const typedItem = item as { value: string };
          return (
            <Pressable>
              <View
                style={{
                  backgroundColor: BLACK,
                  marginHorizontal: 2,
                  marginTop: 10,
                  paddingHorizontal: 20,
                  paddingVertical: 5,
                  borderRadius: 5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    color: TERTIARY_COLOR,
                    fontFamily: 'Montserrat',
                    fontWeight: 300,
                    fontSize: 15,
                  }}
                >
                  {typedItem.value}
                </Text>
              </View>
            </Pressable>
          );
        }}
        visibleSelectedItem={showSelectedItems}
        maxHeight={200}
        activeColor={BLACK}
        valueField={'value'}
        fontFamily="Montserrat"
      />
    </View>
  );
};
