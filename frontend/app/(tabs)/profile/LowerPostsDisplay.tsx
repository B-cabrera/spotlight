import { Tab } from '@rneui/base';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { TERTIARY_COLOR } from '../../../globalStyles';

export default function LowerPostsDisplay() {
  const [tabIndex, setTabIndex] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <Tab
        value={tabIndex}
        onChange={setTabIndex}
        indicatorStyle={{
          display: 'flex',
          backgroundColor: 'white',
        }}
      >
        <Tab.Item icon={{ name: 'graphic-eq', color: TERTIARY_COLOR }} />
        <Tab.Item icon={{ name: 'library-music', color: TERTIARY_COLOR }} />
      </Tab>
    </View>
  );
}
