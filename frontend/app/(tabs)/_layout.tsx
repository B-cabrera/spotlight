import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Feather from '@expo/vector-icons/Feather';
import Fontisto from '@expo/vector-icons/Fontisto';
import Ionicons from '@expo/vector-icons/Ionicons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { BLACK, TERTIARY_COLOR } from '../../globalStyles';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BLACK,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: {
          fontFamily: 'Montserrat',
        },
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
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? TERTIARY_COLOR : 'grey',
                fontFamily: 'Montserrat',
                fontSize: 11,
              }}
            >
              Home
            </Text>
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
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? TERTIARY_COLOR : 'grey',
                fontFamily: 'Montserrat',
                fontSize: 11,
              }}
            >
              Spotlight
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ focused }) => (
            <AntDesign
              name={focused ? 'pluscircle' : 'pluscircleo'}
              size={24}
              color={TERTIARY_COLOR}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? TERTIARY_COLOR : 'grey',
                fontFamily: 'Montserrat',
                fontSize: 11,
              }}
            >
              Post
            </Text>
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
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? TERTIARY_COLOR : 'grey',
                fontFamily: 'Montserrat',
                fontSize: 11,
              }}
            >
              Saves
            </Text>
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
          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                color: focused ? TERTIARY_COLOR : 'grey',
                fontFamily: 'Montserrat',
                fontSize: 11,
              }}
            >
              Profile
            </Text>
          ),
          lazy: false,
        }}
      />
    </Tabs>
  );
}
