import { SafeAreaView, Text, View } from 'react-native';
import { styles } from './styles';

export default function RootPage() {
  return (
    <SafeAreaView style={styles.rootView}>
      <View style={styles.bottomView}>
        <Text>Starting Screen Here</Text>
      </View>
    </SafeAreaView>
  );
}
