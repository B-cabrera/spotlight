import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SpotlightButton } from '../components/SpotlightButton';
import { Link } from 'expo-router';

export default function RootPage() {
  return (
    <SafeAreaView className="flex-1 items-center justify-around bg-background">
      <View className="w-[70%] flex-row justify-around">
        <Link href="/signup" asChild>
          <SpotlightButton text="Sign up" />
        </Link>

        <Link href="/login" asChild>
          <SpotlightButton text="Login" />
        </Link>
      </View>
    </SafeAreaView>
  );
}
