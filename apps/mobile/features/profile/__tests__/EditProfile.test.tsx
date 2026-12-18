import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { EditProfile } from '../EditProfile';
import { mockGenrePreferences, mockProfile } from '../testData';

const mockEditProfile = jest.fn();
const mockUpdatePicture = jest.fn();

jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock('@/fetcher/queries/useGetGenrePreferencesQuery', () => ({
  useGetGenrePreferencesQuery: () => ({ data: mockGenrePreferences, isError: false }),
}));
jest.mock('@/fetcher/mutations/useEditProfileMutation', () => ({
  useEditProfileMutation: () => ({ mutateAsync: mockEditProfile, isPending: false, error: null }),
}));
jest.mock('@/fetcher/mutations/useUpdateProfilePictureMutation', () => ({
  useUpdateProfilePictureMutation: () => ({
    mutateAsync: mockUpdatePicture,
    isPending: false,
    error: null,
  }),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockEditProfile.mockResolvedValue(undefined);
  mockUpdatePicture.mockResolvedValue(undefined);
});

const openForm = () => {
  render(<EditProfile profile={mockProfile} />);
  fireEvent.press(screen.getByRole('button', { name: 'Edit Profile' }));
};

const saveButton = () => screen.getByRole('button', { name: 'Save' });

describe('EditProfile', () => {
  it('fills the form from the profile', () => {
    openForm();

    expect(screen.getByLabelText('Username')).toHaveDisplayValue('brenden');
    expect(screen.getByLabelText('Bio')).toHaveDisplayValue('I like music');
  });

  it('enables Save only after a change', () => {
    openForm();
    expect(saveButton()).toBeDisabled();

    fireEvent.changeText(screen.getByLabelText('Bio'), 'New bio');
    expect(saveButton()).toBeEnabled();

    fireEvent.changeText(screen.getByLabelText('Bio'), 'I like music');
    expect(saveButton()).toBeDisabled();
  });

  it('disables Save for a bio over 100 characters', () => {
    openForm();

    fireEvent.changeText(screen.getByLabelText('Bio'), 'a'.repeat(101));
    expect(saveButton()).toBeDisabled();
    expect(screen.getByText('Bio must be no longer than 100 characters.')).toBeOnTheScreen();
  });

  it.each(['ab', 'has space', 'bad!name', 'a'.repeat(31)])(
    'disables Save for the username %p',
    (username) => {
      openForm();

      fireEvent.changeText(screen.getByLabelText('Username'), username);
      expect(saveButton()).toBeDisabled();
    },
  );

  it('saves only the changed fields and closes', async () => {
    openForm();

    fireEvent.changeText(screen.getByLabelText('Username'), 'newname');
    fireEvent.press(saveButton());

    await waitFor(() => expect(screen.queryByLabelText('Username')).not.toBeOnTheScreen());
    expect(mockEditProfile).toHaveBeenCalledWith({ username: 'newname' });
    expect(mockUpdatePicture).not.toHaveBeenCalled();
  });

  it('uploads a picked picture on save', async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///new.jpg' }],
    } as ImagePicker.ImagePickerResult);
    openForm();

    fireEvent.press(screen.getByRole('button', { name: 'Choose a new profile picture' }));
    await waitFor(() => expect(saveButton()).toBeEnabled());
    fireEvent.press(saveButton());

    await waitFor(() => expect(screen.queryByLabelText('Username')).not.toBeOnTheScreen());
    expect(mockUpdatePicture).toHaveBeenCalledWith('file:///new.jpg');
    expect(mockEditProfile).not.toHaveBeenCalled();
  });

  it('keeps the form open when saving fails', async () => {
    mockEditProfile.mockRejectedValue(new Error('Username taken'));
    openForm();

    fireEvent.changeText(screen.getByLabelText('Username'), 'taken');
    fireEvent.press(saveButton());

    await waitFor(() => expect(mockEditProfile).toHaveBeenCalled());
    expect(screen.getByLabelText('Username')).toHaveDisplayValue('taken');
  });

  it('drops the draft on Close', () => {
    openForm();

    fireEvent.changeText(screen.getByLabelText('Bio'), 'Unsaved bio');
    fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    fireEvent.press(screen.getByRole('button', { name: 'Edit Profile' }));

    expect(screen.getByLabelText('Bio')).toHaveDisplayValue('I like music');
    expect(saveButton()).toBeDisabled();
  });
});
