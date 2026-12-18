import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as DocumentPicker from 'expo-document-picker';
import Toast from 'react-native-toast-message';
import { PostScreen } from '@/features/post/PostScreen';

type StatusListener = (status: { isLoaded: boolean; duration: number }) => void;

const mockPlayer = {
  currentStatus: { isLoaded: false },
  listener: null as StatusListener | null,
  replace: jest.fn(),
  addListener: jest.fn((_event: string, listener: StatusListener) => {
    mockPlayer.listener = listener;
    return { remove: jest.fn() };
  }),
};

jest.mock('expo-audio', () => ({
  useAudioPlayer: () => mockPlayer,
  useAudioPlayerStatus: () => ({ isLoaded: false, duration: 0 }),
}));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('react-native-toast-message', () => ({ show: jest.fn() }));
jest.mock('@/features/post/SnippetTrimmer', () => () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Text: MockText } = require('react-native');
  return <MockText>Trimmer</MockText>;
});

const getDocumentAsync = jest.mocked(DocumentPicker.getDocumentAsync);
const UPLOAD_TEXT = 'Upload your snippet. The spotlight awaits..';

function pickFile() {
  getDocumentAsync.mockResolvedValue({
    canceled: false,
    assets: [{ name: 'song.mp3', uri: 'file:///song.mp3' }],
  } as DocumentPicker.DocumentPickerResult);
  fireEvent.press(screen.getByText(UPLOAD_TEXT));
}

function loadAudio(duration: number) {
  act(() => mockPlayer.listener?.({ isLoaded: true, duration }));
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPlayer.listener = null;
});

describe('PostScreen', () => {
  it('renders the upload box', () => {
    render(<PostScreen />);

    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });

  it('loads a picked file and moves to submission when it is about 15 seconds', async () => {
    render(<PostScreen />);

    pickFile();
    await waitFor(() =>
      expect(mockPlayer.replace).toHaveBeenCalledWith({ uri: 'file:///song.mp3' }),
    );
    loadAudio(15);

    expect(screen.getByText('song.mp3')).toBeOnTheScreen();
    expect(screen.queryByText(UPLOAD_TEXT)).not.toBeOnTheScreen();
  });

  it('moves to the trimmer when the file is too long', async () => {
    render(<PostScreen />);

    pickFile();
    await waitFor(() => expect(mockPlayer.replace).toHaveBeenCalled());
    loadAudio(60);

    expect(screen.getByText('Trimmer')).toBeOnTheScreen();
  });

  it('stays on upload and shows a toast when the file is too short', async () => {
    render(<PostScreen />);

    pickFile();
    await waitFor(() => expect(mockPlayer.replace).toHaveBeenCalled());
    loadAudio(5);

    expect(Toast.show).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });

  it('does nothing when the picker is cancelled', async () => {
    getDocumentAsync.mockResolvedValue({ canceled: true, assets: null });
    render(<PostScreen />);

    fireEvent.press(screen.getByText(UPLOAD_TEXT));
    await waitFor(() => expect(getDocumentAsync).toHaveBeenCalled());

    expect(mockPlayer.replace).not.toHaveBeenCalled();
    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });

  it('ignores load events when no file was picked', () => {
    render(<PostScreen />);

    loadAudio(15);

    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });
});
