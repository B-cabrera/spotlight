import { View } from 'react-native';
import { Screen } from '@/components/ui/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Link } from 'expo-router';

export default function RootPage() {
  return (
    <Screen className="items-center justify-around">
      <View className="w-[70%] flex-row justify-around">
        <Link href="/signup" asChild>
          <Button>
            <Text>Sign up</Text>
          </Button>
        </Link>

        <Link href="/login" asChild>
          <Button>
            <Text>Login</Text>
          </Button>
        </Link>
      </View>
    </Screen>
  );
}
