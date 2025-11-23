import { Text, TouchableOpacity, View } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { TERTIARY_COLOR } from '@/globalStyles';
import { LabeledTextInput } from '@/components/LabeledTextInput';
import { SpotlightButton } from '@/components/SpotlightButton';

type SnippetSubmissionProps = {
  snippetFilename: string;
};

const SnippetSubmission = ({ snippetFilename }: SnippetSubmissionProps) => {
  return (
    <View style={{ height: '100%', padding: 10, gap: 20 }}>
      <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-around' }}>
        <View>
          <Text style={{ fontWeight: 900, fontFamily: 'Montserrat', color: TERTIARY_COLOR }}>
            Filename
          </Text>
          <Text style={{ fontFamily: 'Montserrat', color: TERTIARY_COLOR }}>{snippetFilename}</Text>
        </View>
        <View>
          <SpotlightButton text="Replace" />
        </View>
      </View>
      <TouchableOpacity
        style={{
          display: 'flex',
          borderWidth: 1,
          borderColor: 'white',
          width: '100%',
          borderStyle: 'dashed',
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 10,
          height: '50%',
        }}
      >
        <FontAwesome name="file-photo-o" size={20} color="white" />
        <Text style={{ color: TERTIARY_COLOR, fontFamily: 'Montserrat', fontWeight: 800 }}>
          Upload snippet photo
        </Text>
      </TouchableOpacity>
      <LabeledTextInput label="Song" onTextChange={() => null} maxLength={10} />
      <LabeledTextInput
        label="Caption"
        onTextChange={() => null}
        maxLength={150}
        multiline={true}
        numberofLines={3}
      />
      <SpotlightButton text="Post" style={{ width: '100%' }} textStyle={{ textAlign: 'center' }} />
    </View>
  );
};

export default SnippetSubmission;
