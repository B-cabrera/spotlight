import { View, Text } from 'react-native';
import { TERTIARY_COLOR } from '../../globalStyles';

type BioDisplayProps = {
  bio: string | null;
};

export const BioDisplay = ({ bio }: BioDisplayProps) => {
  if (!bio) {
    return null;
  }

  return (
    <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
      <Text style={{ color: TERTIARY_COLOR, fontFamily: 'Montserrat', fontSize: 13 }}>{bio}</Text>
    </View>
  );
};
