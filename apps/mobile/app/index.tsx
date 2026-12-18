import { View } from 'react-native';
import { Screen } from '@/components/ui/screen';
import { SpotlightButton } from '../components/SpotlightButton';
import { Link } from 'expo-router';

export default function RootPage() {
  return (
    <Screen className="items-center justify-around">
      <View className="w-[70%] flex-row justify-around">
        <Link href="/signup" asChild>
          <SpotlightButton text="Sign up" />
        </Link>

        <Link href="/login" asChild>
          <SpotlightButton text="Login" />
        </Link>
      </View>
    </Screen>
  );
}
