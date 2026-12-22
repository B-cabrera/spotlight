import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as DocumentPicker from 'expo-document-picker';
import Toast from 'react-native-toast-message';
import { PostScreen } from '@/features/post/PostScreen';

type StatusListener = (status: { isLoaded: boolean; duration: number }) => void;

function mockCreatePlayer() {
  const player = {
    currentStatus: { isLoaded: false },
    listener: null as StatusListener | null,
    addListener: (_event: string, listener: StatusListener) => {
      player.listener = listener;
      return { remove: jest.fn() };
    },
  };
  return player;
}

// Mirrors expo-audio: the same source keeps its player, a new source gets a new one
const mockAudio = {
  sourceKey: undefined as string | undefined,
  player: mockCreatePlayer(),
};

jest.mock('expo-audio', () => ({
  useAudioPlayer: (source: unknown) => {
    const key = JSON.stringify(source);
    if (key !== mockAudio.sourceKey) {
      mockAudio.sourceKey = key;
      mockAudio.player = mockCreatePlayer();
    }
    return mockAudio.player;
  },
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

async function pickFile(name = 'song.mp3') {
  const uri = `file:///${name}`;
  getDocumentAsync.mockResolvedValue({
    canceled: false,
    assets: [{ name, uri }],
  } as DocumentPicker.DocumentPickerResult);
  fireEvent.press(screen.getByText(UPLOAD_TEXT));
  await waitFor(() => expect(mockAudio.sourceKey).toBe(JSON.stringify({ uri })));
}

function loadAudio(duration: number) {
  const { player } = mockAudio;
  act(() => player.listener?.({ isLoaded: true, duration }));
  player.currentStatus.isLoaded = true;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockAudio.sourceKey = undefined;
});

describe('PostScreen', () => {
  it('renders the upload box', () => {
    render(<PostScreen />);

    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });

  it('moves to submission when the file is about 15 seconds', async () => {
    render(<PostScreen />);

    await pickFile();
    loadAudio(15);

    expect(screen.getByText('song.mp3')).toBeOnTheScreen();
    expect(screen.queryByText(UPLOAD_TEXT)).not.toBeOnTheScreen();
  });

  it('moves to the trimmer when the file is too long', async () => {
    render(<PostScreen />);

    await pickFile();
    loadAudio(60);

    expect(screen.getByText('Trimmer')).toBeOnTheScreen();
  });

  it('stays on upload and shows a toast when the file is too short', async () => {
    render(<PostScreen />);

    await pickFile();
    loadAudio(5);

    expect(Toast.show).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });

  it('validates a second pick after a too-short file', async () => {
    render(<PostScreen />);

    await pickFile('short.mp3');
    loadAudio(5);
    await pickFile('long.mp3');
    loadAudio(60);

    expect(screen.getByText('Trimmer')).toBeOnTheScreen();
  });

  it('validates the same file picked again after it was too short', async () => {
    render(<PostScreen />);

    await pickFile();
    loadAudio(5);
    await pickFile();
    loadAudio(15);

    expect(screen.getByText('song.mp3')).toBeOnTheScreen();
  });

  it('does nothing when the picker is cancelled', async () => {
    getDocumentAsync.mockResolvedValue({ canceled: true, assets: null });
    render(<PostScreen />);

    fireEvent.press(screen.getByText(UPLOAD_TEXT));
    await waitFor(() => expect(getDocumentAsync).toHaveBeenCalled());

    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });

  it('ignores load events when no file was picked', () => {
    render(<PostScreen />);

    loadAudio(15);

    expect(screen.getByText(UPLOAD_TEXT)).toBeOnTheScreen();
  });
});
