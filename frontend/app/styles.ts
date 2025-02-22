import { StyleSheet } from 'react-native';
import { globalStyles } from '../globalStyles';

export const styles = StyleSheet.create({
  rootView: {
    ...globalStyles.safeAreaView,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  bottomView: {
    width: '70%',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
