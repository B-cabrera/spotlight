import { useState } from 'react';
import { View } from 'react-native';
import { TERTIARY_COLOR } from '../../../globalStyles';
import { IconTabs } from '../../../components/IconTabs';

export default function LowerPostsDisplay() {
  const [tabIndex, setTabIndex] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <IconTabs
        icons={['graphic-eq', 'library-music']}
        value={tabIndex}
        onChange={setTabIndex}
        color={TERTIARY_COLOR}
      />
    </View>
  );
}
