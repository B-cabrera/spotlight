import { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

type IconTabsProps = {
  icons: ComponentProps<typeof MaterialIcons>['name'][];
  value: number;
  onChange: (index: number) => void;
  color: string;
};

/**
 * A row of equal-width icon tabs with a white line under the selected one.
 * Stopgap for the @rneui Tab until the Phase 4 component library.
 */
export const IconTabs = ({ icons, value, onChange, color }: IconTabsProps) => (
  <View style={styles.row} accessibilityRole="tablist">
    {icons.map((name, index) => (
      <Pressable
        key={name}
        style={styles.tab}
        onPress={() => onChange(index)}
        accessibilityRole="tab"
        accessibilityState={{ selected: index === value }}
      >
        <MaterialIcons name={name} size={24} color={color} />
        <View style={[styles.indicator, index === value && styles.indicatorSelected]} />
      </Pressable>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 12,
  },
  indicator: {
    alignSelf: 'stretch',
    height: 2,
    marginTop: 12,
    backgroundColor: 'transparent',
  },
  indicatorSelected: {
    backgroundColor: 'white',
  },
});
