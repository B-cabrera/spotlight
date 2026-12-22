import { useEffect, useRef, useState } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import Toast from 'react-native-toast-message';
import { Screen } from '@/components/ui/screen';
import { useDelayedLoading } from '@/hooks/useDelayedLoading';
import { SnippetUploadBox, type SnippetFile } from './SnippetUploadBox';
import SnippetTrimmer from './SnippetTrimmer';
import SnippetSubmission from './SnippetSubmission';

type Step = 'UPLOAD' | 'TRIM' | 'SUBMIT';

export const MIN_DURATION_IN_SECONDS = 14;
export const MAX_DURATION_IN_SECONDS = 16;

export function PostScreen() {
  const [snippetFile, setSnippetFile] = useState<SnippetFile | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [step, setStep] = useState<Step>('UPLOAD');
  const { delayedLoading } = useDelayedLoading(isValidating);
  // A new source creates a new player, so every pick starts unloaded and reports its own load
  const player = useAudioPlayer(snippetFile ? { uri: snippetFile.uri } : null, {
    updateInterval: 100,
  });
  // The trimmer reads player.currentTime, so this keeps the screen re-rendering during playback
  const status = useAudioPlayerStatus(player);
  const validatingRef = useRef(false);

  // A picked file is validated once the player reports it loaded
  useEffect(() => {
    let wasLoaded = player.currentStatus.isLoaded;
    const subscription = player.addListener('playbackStatusUpdate', (update) => {
      const justLoaded = update.isLoaded && !wasLoaded;
      wasLoaded = update.isLoaded;
      if (!justLoaded || !validatingRef.current) return;

      validatingRef.current = false;
      setIsValidating(false);
      if (update.duration < MIN_DURATION_IN_SECONDS) {
        setSnippetFile(null);
        Toast.show({
          type: 'error',
          text1: 'Snippet is too short! The people need to hear at least 15 secs of your work!',
        });
      } else {
        setStep(update.duration > MAX_DURATION_IN_SECONDS ? 'TRIM' : 'SUBMIT');
      }
    });
    return () => subscription.remove();
  }, [player]);

  function pickSnippet(file: SnippetFile) {
    setSnippetFile(file);
    setIsValidating(true);
    validatingRef.current = true;
  }

  return <Screen>{renderStep()}</Screen>;

  function renderStep() {
    switch (step) {
      case 'UPLOAD':
        return <SnippetUploadBox onPick={pickSnippet} isLoading={delayedLoading} />;
      case 'TRIM':
        return (
          <SnippetTrimmer
            duration={status.duration}
            player={player}
            goBack={() => {
              setSnippetFile(null);
              setStep('UPLOAD');
            }}
            trimSnippet={(startTime, endTime) => {
              console.log(`trimming the damn snippet from ${startTime} to ${endTime}`);
              setStep('SUBMIT');
            }}
          />
        );
      case 'SUBMIT':
        return <SnippetSubmission snippetFilename={snippetFile!.name} />;
    }
  }
}
