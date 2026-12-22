import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import RootLayout from '@/app/_layout';
import { useCompleteProfileMutation } from '@/fetcher/mutations/useCompleteProfileMutation';
import { completeProfile, getUserProfile } from '@/fetcher/fetches';
import { queryClient } from '@/fetcher/queryClient';
import { retrieveToken } from '@/fetcher/tokenService';
import { useAuth } from '../AuthProvider';

jest.mock('../../global.css', () => ({}));
jest.mock('@expo-google-fonts/montserrat', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-splash-screen', () => ({ hideAsync: jest.fn() }));
jest.mock('@/fetcher/fetches');
jest.mock('@/fetcher/tokenService');
// Shows the screens the guards allow: route names, and a button that finishes setup
jest.mock('expo-router', () => {
  const Stack = ({ children }: MockChildren) => children;
  Stack.Protected = ({ guard, children }: MockChildren & { guard: boolean }) =>
    guard ? children : null;
  Stack.Screen = ({ name }: { name: string }) => <MockScreen name={name} />;
  return { Stack };
});
type MockChildren = { children: React.ReactNode };

const { Text } = jest.requireActual('react-native');

function MockScreen({ name }: { name: string }) {
  const { signIn } = useAuth();
  const { mutate } = useCompleteProfileMutation();
  const finishSetup = () => mutate({} as never, { onSuccess: signIn });
  return <Text onPress={name === 'complete-profile' ? finishSetup : undefined}>{name}</Text>;
}

const profileWith = (username: string | null) => ({ username }) as never;

beforeEach(() => {
  queryClient.clear();
  jest.mocked(retrieveToken).mockResolvedValue('refresh-token');
});
afterEach(() => queryClient.clear());

it('opens profile setup for a session without a username, then the tabs once it is saved', async () => {
  jest.mocked(getUserProfile).mockResolvedValue(profileWith(null));
  jest.mocked(completeProfile).mockResolvedValue({ signedUrl: 'url' } as never);
  render(<RootLayout />);

  const setup = await screen.findByText('complete-profile');
  expect(screen.queryByText('(tabs)')).not.toBeOnTheScreen();

  jest.mocked(getUserProfile).mockClear().mockResolvedValue(profileWith('brenden'));
  fireEvent.press(setup);

  await screen.findByText('(tabs)');
  await waitFor(() => expect(getUserProfile).toHaveBeenCalled());
  expect(screen.queryByText('complete-profile')).not.toBeOnTheScreen();
});

it('stays on the tabs for a finished account', async () => {
  jest.mocked(getUserProfile).mockResolvedValue(profileWith('brenden'));
  render(<RootLayout />);

  await screen.findByText('(tabs)');
  await waitFor(() => expect(queryClient.isFetching()).toBe(0));
  expect(screen.queryByText('complete-profile')).not.toBeOnTheScreen();
});

it('stays on the tabs when the profile fails to load', async () => {
  jest.mocked(getUserProfile).mockRejectedValue(new Error('offline'));
  render(<RootLayout />);

  await screen.findByText('(tabs)');
  await waitFor(() => expect(getUserProfile).toHaveBeenCalled());
  expect(screen.queryByText('complete-profile')).not.toBeOnTheScreen();
});
