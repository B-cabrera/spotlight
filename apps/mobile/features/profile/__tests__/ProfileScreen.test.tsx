import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProfileScreen } from '../ProfileScreen';
import { useGetUserProfileQuery } from '@/fetcher/queries/useGetUserProfileQuery';
import { mockGenrePreferences, mockProfile } from '../testData';

jest.mock('@/fetcher/queries/useGetUserProfileQuery');
jest.mock('@/fetcher/queries/useGetGenrePreferencesQuery', () => ({
  useGetGenrePreferencesQuery: () => ({ data: mockGenrePreferences, isError: false }),
}));
jest.mock('@/fetcher/mutations/useDeleteAccountMutation', () => ({
  useDeleteAccountMutation: () => ({ mutate: mockDeleteAccount, isPending: false, error: null }),
}));
jest.mock('@/fetcher/mutations/useEditProfileMutation', () => ({
  useEditProfileMutation: () => ({ mutateAsync: jest.fn(), isPending: false, error: null }),
}));
jest.mock('@/fetcher/mutations/useUpdateProfilePictureMutation', () => ({
  useUpdateProfilePictureMutation: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
    error: null,
  }),
}));
jest.mock('@/auth/AuthProvider', () => ({
  useAuth: () => ({ signOut: mockSignOut, endSession: jest.fn() }),
}));

const mockDeleteAccount = jest.fn();
const mockSignOut = jest.fn();
const mockedProfileQuery = jest.mocked(useGetUserProfileQuery);

const mockProfileQuery = (result: object) =>
  mockedProfileQuery.mockReturnValue(result as ReturnType<typeof useGetUserProfileQuery>);

beforeEach(() => jest.clearAllMocks());

describe('ProfileScreen', () => {
  it('shows the profile', () => {
    mockProfileQuery({ data: mockProfile, isPending: false, isError: false });
    render(<ProfileScreen />);

    expect(screen.getByText('@brenden')).toBeOnTheScreen();
    expect(screen.getByText('5')).toBeOnTheScreen();
    expect(screen.getByText('12')).toBeOnTheScreen();
    expect(screen.getByText('34')).toBeOnTheScreen();
    expect(screen.getByText('I like music')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Edit Profile' })).toBeOnTheScreen();
  });

  it('shows a skeleton while loading', () => {
    mockProfileQuery({ data: undefined, isPending: true, isError: false });
    render(<ProfileScreen />);

    expect(screen.getByTestId('profile-skeleton')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Edit Profile' })).not.toBeOnTheScreen();
  });

  it('shows the error and retries', () => {
    const refetch = jest.fn().mockResolvedValue(undefined);
    mockProfileQuery({
      isPending: false,
      isError: true,
      error: new Error('Network down'),
      refetch,
    });
    render(<ProfileScreen />);

    expect(screen.getByText('Network down')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('logs out', () => {
    mockProfileQuery({ data: mockProfile, isPending: false, isError: false });
    render(<ProfileScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Log out' }));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('asks before deleting the account', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    mockProfileQuery({ data: mockProfile, isPending: false, isError: false });
    render(<ProfileScreen />);

    fireEvent.press(screen.getByRole('button', { name: 'Delete account' }));
    expect(alert).toHaveBeenCalledWith('Delete account?', expect.any(String), expect.any(Array));
    expect(mockDeleteAccount).not.toHaveBeenCalled();

    const buttons = alert.mock.calls[0][2]!;
    buttons.find((b) => b.text === 'Delete')!.onPress!();
    expect(mockDeleteAccount).toHaveBeenCalledTimes(1);
  });
});
