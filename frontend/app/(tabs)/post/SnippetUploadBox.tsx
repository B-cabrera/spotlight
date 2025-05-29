import { Text, TouchableOpacity } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { TERTIARY_COLOR } from '@/globalStyles';
import * as DocumentPicker from 'expo-document-picker';
import { ActivityIndicator } from 'react-native';

type SnippetUploadBoxProps = {
  chooseSnippetFile: (snippetIdentifiers: { name: string; uri: string }) => void;
  isLoading: boolean;
};

export default function SnippetUploadBox({ chooseSnippetFile, isLoading }: SnippetUploadBoxProps) {
  return (
    <TouchableOpacity
      style={[
        {
          borderWidth: 2,
          borderColor: TERTIARY_COLOR,
          flex: 1,
          marginHorizontal: 5,
          borderStyle: 'dashed',
          borderRadius: 10,
          justifyContent: 'center',
          alignItems: 'center',
          gap: 20,
        },
        isLoading && { opacity: 0.7 },
      ]}
      onPress={async () => {
        const result = await DocumentPicker.getDocumentAsync({});

        if (!result.canceled) {
          chooseSnippetFile({ name: result.assets[0].name, uri: result.assets[0].uri });
        }
      }}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator />
      ) : (
        <FontAwesome name="file-audio-o" size={50} color={TERTIARY_COLOR} />
      )}
      <Text
        style={{
          fontFamily: 'Montserrat',
          color: TERTIARY_COLOR,
        }}
      >
        {isLoading ? 'Validating snippet...' : 'Upload your snippet. The spotlight awaits..'}
      </Text>
    </TouchableOpacity>
  );
}
