import { Tabs } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BLACK, TERTIARY_COLOR } from '../../globalStyles';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BLACK,
          borderTopWidth: 0,
        },
        tabBarLabel: TabBarLabel,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'home-sharp' : 'home-outline'}
              size={24}
              color={TERTIARY_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="spotlight"
        options={{
          title: 'Spotlight',
          tabBarIcon: ({ focused }) => (
            <MaterialCommunityIcons
              name={focused ? 'lightbulb-on' : 'lightbulb-on-outline'}
              size={24}
              color={TERTIARY_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'add-circle' : 'add-circle-outline'}
              size={24}
              color={TERTIARY_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="saves"
        options={{
          title: 'Saves',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'bookmark-sharp' : 'bookmark-outline'}
              size={24}
              color={TERTIARY_COLOR}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          href: '/(tabs)/profile',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'person-sharp' : 'person-outline'}
              size={24}
              color={TERTIARY_COLOR}
            />
          ),
          lazy: false,
        }}
      />
    </Tabs>
  );
}

function TabBarLabel({ focused, children }: { focused: boolean; children: string }) {
  return (
    <Text className={cn('text-[11px]', focused ? 'text-foreground' : 'text-inactive')}>
      {children}
    </Text>
  );
}
