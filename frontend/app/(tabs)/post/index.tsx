import { globalStyles } from '@/globalStyles';
import { SafeAreaView } from 'react-native-safe-area-context';
import SnippetUploadBox from './SnippetUploadBox';
import { useEffect, useState } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';
import Toast from 'react-native-toast-message';
import SnippetTrimmer from './SnippetTrimmer';
import SnippetSubmission from './SnippetSubmission';

type AudioProcessingModes = 'UPLOAD' | 'TRIM' | 'SUBMIT' | 'REJECT';

export const MIN_DURATION_IN_SECONDS = 14;
export const MAX_DURATION_IN_SECONDS = 16;

export default function PostTab() {
  const [snippetFile, setSnippetFile] = useState<{ name: string; uri: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<AudioProcessingModes>('UPLOAD');
  const { delayedLoading } = useDelayedLoading(isLoading);
  const player = useAudioPlayer(null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (snippetFile) {
      setIsLoading(true);
      player.replace({ uri: snippetFile.uri });
    }
  }, [snippetFile]);

  useEffect(() => {
    if (status.isLoaded && snippetFile) {
      const resultingMode = processAudio();
      setMode(resultingMode);
      setIsLoading(false);
    }
  }, [status.isLoaded]);

  useEffect(() => {
    if (mode === 'REJECT') {
      setMode('UPLOAD');
      Toast.show({
        type: 'error',
        text1: 'Snippet is too short! The people need to hear at least 15 secs of your work!',
      });
    }
  }, [mode]);

  return <SafeAreaView style={globalStyles.safeAreaView}>{renderStep(mode)}</SafeAreaView>;

  function processAudio(): AudioProcessingModes {
    if (status.duration < MIN_DURATION_IN_SECONDS) return 'REJECT';
    if (status.duration > MAX_DURATION_IN_SECONDS) return 'TRIM';

    return 'SUBMIT';
  }

  function renderStep(mode: AudioProcessingModes) {
    switch (mode) {
      case 'UPLOAD':
        return <SnippetUploadBox chooseSnippetFile={setSnippetFile} isLoading={delayedLoading} />;
      case 'TRIM':
        return (
          <SnippetTrimmer
            duration={status.duration}
            player={player}
            goBack={() => {
              setSnippetFile(null);
              setMode('UPLOAD');
            }}
            trimSnippet={(startTime, endTime) => {
              console.log(`trimming the damn snippet from ${startTime} to ${endTime}`);
              setMode('SUBMIT');
            }}
          />
        );
      case 'SUBMIT':
        return <SnippetSubmission snippetFilename={snippetFile!.name} />;
    }
  }
}
