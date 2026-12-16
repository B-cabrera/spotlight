import { StyleSheet } from 'react-native';
import { globalStyles } from '../globalStyles';

const styles = StyleSheet.create({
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

export default styles;
