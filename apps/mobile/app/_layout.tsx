import '../global.css';
import { Stack } from 'expo-router';
import {
  Montserrat_300Light,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { Banner } from '../components/Banner';
import { View } from 'react-native';
import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { queryClient } from '../fetcher/queryClient';

// Android resolves custom fonts by registered name and ignores fontWeight, so each weight gets its own family.
const fonts = {
  'Montserrat-Light': Montserrat_300Light,
  Montserrat: Montserrat_400Regular,
  'Montserrat-SemiBold': Montserrat_600SemiBold,
  'Montserrat-Bold': Montserrat_700Bold,
};

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>

      <Toast
        position="bottom"
        config={{
          error: ({ text1 }) => {
            return (
              <View style={{ width: '80%' }}>
                <Banner text={text1 ?? 'Toast text1 not set'} type="error" />
              </View>
            );
          },
        }}
      />
    </QueryClientProvider>
  );
}

/** Signed-in users only reach the tabs; signed-out users only reach welcome, signup and login. */
function RootNavigator() {
  const { status } = useAuth();

  // reading the stored session takes a moment; render nothing rather than flash the wrong screen
  if (status === 'loading') return null;

  const signedIn = status === 'signedIn';

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="index" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}
