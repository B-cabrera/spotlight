// Tests run without apps/mobile/.env
process.env.EXPO_PUBLIC_API_URL ??= 'http://localhost:8080/api';

// Treat fonts as loaded, so @expo/vector-icons icons don't update state after render
jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  isLoaded: () => true,
  loadAsync: () => Promise.resolve(),
}));
