import { ActivityIndicator, TouchableOpacity } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as DocumentPicker from 'expo-document-picker';
import { cssInterop } from 'nativewind';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const Icon = cssInterop(FontAwesome, {
  className: { target: 'style', nativeStyleToProp: { color: true } },
});

export type SnippetFile = { name: string; uri: string };

type SnippetUploadBoxProps = {
  onPick: (file: SnippetFile) => void;
  isLoading: boolean;
};

export function SnippetUploadBox({ onPick, isLoading }: SnippetUploadBoxProps) {
  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({});
    if (result.canceled) return;

    const [asset] = result.assets;
    onPick({ name: asset.name, uri: asset.uri });
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      className={cn(
        'mx-[5px] flex-1 items-center justify-center gap-5 rounded-[10px] border-2 border-dashed border-foreground',
        isLoading && 'opacity-70',
      )}
      onPress={pickFile}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator />
      ) : (
        <Icon name="file-audio-o" size={50} className="text-foreground" />
      )}
      <Text className="text-[14px]">
        {isLoading ? 'Validating snippet...' : 'Upload your snippet. The spotlight awaits..'}
      </Text>
    </TouchableOpacity>
  );
}
