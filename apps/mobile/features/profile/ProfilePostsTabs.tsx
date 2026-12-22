import { useState } from 'react';
import { View } from 'react-native';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MaterialIcon } from '@/components/icons';

export function ProfilePostsTabs() {
  const [tab, setTab] = useState('snippets');

  return (
    <View className="flex-1">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="snippets" accessibilityLabel="Snippets">
            <MaterialIcon name="graphic-eq" size={24} className="text-foreground" />
          </TabsTrigger>
          <TabsTrigger value="library" accessibilityLabel="Library">
            <MaterialIcon name="library-music" size={24} className="text-foreground" />
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  );
}
