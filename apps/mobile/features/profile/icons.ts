import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { cssInterop } from 'nativewind';

// Lets a text-* class set the icon's color prop
const colorFromClassName = {
  className: { target: 'style', nativeStyleToProp: { color: true } },
} as const;

export const FeatherIcon = cssInterop(Feather, colorFromClassName);
export const IonIcon = cssInterop(Ionicons, colorFromClassName);
export const MaterialIcon = cssInterop(MaterialIcons, colorFromClassName);
