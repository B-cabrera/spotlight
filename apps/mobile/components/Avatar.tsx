import { Image, StyleSheet, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';

type AvatarProps = {
  size: number;
  /** Shown when set; otherwise the placeholder icon is shown. */
  uri?: string | null;
  /** Placeholder icon when there is no image. */
  icon?: 'person' | 'camera';
};

/**
 * A round profile picture, or a placeholder icon in a grey circle.
 * Stopgap for the @rneui Avatar until the Phase 4 component library.
 */
export const Avatar = ({ size, uri, icon = 'person' }: AvatarProps) => {
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return <Image source={{ uri }} style={[styles.container, circle]} resizeMode="cover" />;
  }

  const iconSize = size / 2;

  return (
    <View style={[styles.container, circle]}>
      {icon === 'camera' ? (
        <Feather name="camera" size={iconSize} style={styles.icon} />
      ) : (
        <Ionicons name="person-sharp" size={iconSize} style={styles.icon} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#424242',
  },
  icon: {
    color: 'white',
    opacity: 0.5,
  },
});
