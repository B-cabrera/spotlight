import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { BIO_MAX_LENGTH } from '@spotlight/contracts';
import { ProfileSetupScreen } from '../ProfileSetupScreen';

const mockAuth = { signIn: jest.fn(), signOut: jest.fn() };
const mockGenres = { data: { genres: ['Pop', 'Rock'] }, error: null as Error | null };
const mockRefetch = jest.fn();
const mockComplete = { mutate: jest.fn(), error: null as Error | null };
const mockUpload = { mutate: jest.fn(), error: null as Error | null };

jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock('@/auth/AuthProvider', () => ({ useAuth: () => mockAuth }));
jest.mock('@/fetcher/queries/useGenresQuery', () => ({
  useGenresQuery: () => ({ ...mockGenres, isLoading: false, refetch: mockRefetch }),
}));
jest.mock('@/fetcher/mutations/useCompleteProfileMutation', () => ({
  useCompleteProfileMutation: () => ({ ...mockComplete, isPending: false, reset: jest.fn() }),
}));
jest.mock('@/fetcher/mutations/useUploadProfilePictureMutation', () => ({
  useUploadProfilePictureMutation: () => ({ ...mockUpload, isPending: false, reset: jest.fn() }),
}));
// The real list only opens after a native layout, so picking from it can't be tested here
jest.mock('@/components/MultiSelectInput', () => {
  const { Text } = jest.requireActual('react-native');
  return {
    MultiSelectInput: ({ selected, onChange }: MockMultiSelectProps) => (
      <Text onPress={() => onChange(['Rock'])}>{selected.join() || 'Pick Rock'}</Text>
    ),
  };
});
type MockMultiSelectProps = { selected: string[]; onChange: (selected: string[]) => void };

const button = (name: string) => screen.getByRole('button', { name });
const usernameInput = () => screen.getByLabelText('What should we call you?');
const cityInput = () => screen.getByLabelText('Rep your city! Where are you from?');
const bioInput = () => screen.getByLabelText('Introduce yourself with a short bio.');

const fillDetails = ({ username = 'brenden', city = 'Newark' } = {}) => {
  fireEvent.changeText(usernameInput(), username);
  fireEvent.press(screen.getByText('Pick Rock'));
  fireEvent.changeText(cityInput(), city);
};
const goToBio = () => {
  render(<ProfileSetupScreen />);
  fillDetails();
  fireEvent.press(button('Continue'));
};
const goToPicture = () => {
  goToBio();
  fireEvent.press(button('Skip'));
};

beforeEach(() => {
  jest.clearAllMocks();
  mockGenres.error = null;
  mockComplete.error = null;
  mockUpload.error = null;
  mockComplete.mutate.mockImplementation((_details, { onSuccess }) =>
    onSuccess({ signedUrl: 'https://upload' }),
  );
  mockUpload.mutate.mockImplementation((_picture, { onSuccess }) => onSuccess());
});

describe('details step', () => {
  it('enables Continue once every field is filled', () => {
    render(<ProfileSetupScreen />);
    expect(button('Continue')).toBeDisabled();

    fillDetails();

    expect(button('Continue')).toBeEnabled();
  });

  it('shows what is wrong with a field and stays on the step', () => {
    render(<ProfileSetupScreen />);
    fillDetails({ username: 'bad name', city: '123' });

    fireEvent.press(button('Continue'));

    expect(
      screen.getByText('Username must not contain spaces or special characters'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Invalid city.')).toBeOnTheScreen();
  });

  it('can be left by logging out', () => {
    render(<ProfileSetupScreen />);

    fireEvent.press(button('Log out'));

    expect(mockAuth.signOut).toHaveBeenCalled();
  });

  it('offers a retry when the genres fail to load', () => {
    mockGenres.error = new Error('offline');
    render(<ProfileSetupScreen />);

    fireEvent.press(button('Try again'));

    expect(mockRefetch).toHaveBeenCalled();
  });
});

describe('bio step', () => {
  it('limits the bio to what the API accepts', () => {
    goToBio();

    expect(bioInput()).toHaveProp('maxLength', BIO_MAX_LENGTH);
  });

  it('saves the profile with the trimmed bio', () => {
    goToBio();

    fireEvent.changeText(bioInput(), ' hello ');
    fireEvent.press(button('Continue'));

    expect(mockComplete.mutate).toHaveBeenCalledWith(
      { username: 'brenden', genrePreferences: ['Rock'], city: 'Newark', bio: 'hello' },
      expect.anything(),
    );
    expect(screen.getByText('Upload a profile picture!')).toBeOnTheScreen();
  });

  it('saves the profile without a bio on Skip', () => {
    goToPicture();

    expect(mockComplete.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ bio: undefined }),
      expect.anything(),
    );
  });

  it('shows a save error, and Back keeps the details so they can be fixed', () => {
    mockComplete.error = new Error('Username is already in use.');
    goToBio();
    expect(screen.getByText('Username is already in use.')).toBeOnTheScreen();

    fireEvent.press(button('Back'));

    expect(usernameInput()).toHaveDisplayValue('brenden');
    expect(cityInput()).toHaveDisplayValue('Newark');
    expect(screen.getByText('Rock')).toBeOnTheScreen();
  });
});

describe('picture step', () => {
  it('signs in on Skip without uploading', () => {
    goToPicture();
    expect(mockAuth.signIn).not.toHaveBeenCalled();

    fireEvent.press(button('Skip'));

    expect(mockAuth.signIn).toHaveBeenCalled();
    expect(mockUpload.mutate).not.toHaveBeenCalled();
  });

  it('uploads the picked picture, then signs in', async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///me.png' }],
    } as ImagePicker.ImagePickerResult);
    goToPicture();
    expect(button('Continue')).toBeDisabled();

    fireEvent.press(button('Upload profile picture'));
    await waitFor(() => expect(button('Continue')).toBeEnabled());
    fireEvent.press(button('Continue'));

    expect(mockUpload.mutate).toHaveBeenCalledWith(
      { signedUrl: 'https://upload', fileURI: 'file:///me.png' },
      expect.anything(),
    );
    expect(mockAuth.signIn).toHaveBeenCalled();
  });

  it('shows an upload error', () => {
    mockUpload.error = new Error("Couldn't upload your picture. Please try again.");
    goToPicture();

    expect(screen.getByText("Couldn't upload your picture. Please try again.")).toBeOnTheScreen();
  });
});
