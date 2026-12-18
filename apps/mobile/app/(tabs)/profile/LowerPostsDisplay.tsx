import { useState } from 'react';
import { View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { TERTIARY_COLOR } from '../../../globalStyles';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LowerPostsDisplay() {
  const [tab, setTab] = useState('snippets');

  return (
    <View style={{ flex: 1 }}>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="snippets">
            <MaterialIcons name="graphic-eq" size={24} color={TERTIARY_COLOR} />
          </TabsTrigger>
          <TabsTrigger value="library">
            <MaterialIcons name="library-music" size={24} color={TERTIARY_COLOR} />
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  );
}
