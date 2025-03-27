import { SafeAreaView, View } from 'react-native';
import styles from './styles';
import { SpotlightButton } from '../components/SpotlightButton';
import { Link } from 'expo-router';

export default function RootPage() {
  return (
    <SafeAreaView style={styles.rootView}>
      <View style={styles.bottomView}>
        <Link href="/signup" asChild>
          <SpotlightButton text="Sign up" />
        </Link>

        <Link href="/login" asChild>
          <SpotlightButton text="Login" />
        </Link>
      </View>
    </SafeAreaView>
  );
}
