import { TouchableOpacity, View } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LabeledTextInput } from '@/components/LabeledTextInput';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

type SnippetSubmissionProps = {
  snippetFilename: string;
};

const SnippetSubmission = ({ snippetFilename }: SnippetSubmissionProps) => {
  return (
    <View className="h-full gap-5 p-2.5">
      <View className="flex-row justify-around">
        <View>
          <Text className="font-bold text-[14px]">Filename</Text>
          <Text className="text-[14px]">{snippetFilename}</Text>
        </View>
        <View>
          <Button>
            <Text>Replace</Text>
          </Button>
        </View>
      </View>
      <TouchableOpacity className="h-1/2 w-full flex-row items-center justify-center gap-2.5 rounded-[10px] border border-dashed border-white">
        <FontAwesome name="file-photo-o" size={20} color="white" />
        <Text className="font-bold text-[14px]">Upload snippet photo</Text>
      </TouchableOpacity>
      <LabeledTextInput label="Song" onTextChange={() => null} maxLength={10} />
      <LabeledTextInput
        label="Caption"
        onTextChange={() => null}
        maxLength={150}
        multiline={true}
        numberOfLines={3}
      />
      <Button className="w-full">
        <Text>Post</Text>
      </Button>
    </View>
  );
};

export default SnippetSubmission;
