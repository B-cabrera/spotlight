import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Link } from 'expo-router';

export default function RootPage() {
  return (
    <SafeAreaView className="flex-1 items-center justify-around bg-background">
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
    </SafeAreaView>
  );
}
