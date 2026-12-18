import { StyleSheet } from 'react-native';
import { TERTIARY_COLOR } from '../../globalStyles';

const commonStyles = StyleSheet.create({
  rootView: {
    padding: 50,
    flex: 1,
    gap: '10%',
  },
  upperTextView: {
    gap: 48,
  },
  titleText: {
    fontSize: 32,
    letterSpacing: 2,
    fontFamily: 'Montserrat-SemiBold',
    color: TERTIARY_COLOR,
  },
  descriptionText: {
    fontSize: 13,
    letterSpacing: 2,
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
  },
});

export default {
  commonStyles,
};
