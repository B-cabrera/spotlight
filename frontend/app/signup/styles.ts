import { StyleSheet } from 'react-native';
import { BLACK, TERTIARY_COLOR } from '../../globalStyles';

const commonStyles = StyleSheet.create({
  rootView: {
    padding: 50,
    flex: 1,
    gap: '20%',
  },
  upperTextView: {
    gap: 48,
  },
  titleText: {
    fontSize: 32,
    letterSpacing: 2,
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
    fontWeight: '600',
  },
  descriptionText: {
    fontSize: 13,
    letterSpacing: 2,
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
    fontWeight: '400',
  },
  buttonStyle: {
    width: '100%',
  },
  buttonTextStyle: {
    textAlign: 'center',
  },
});

const phoneNumberStepStyles = StyleSheet.create({
  phoneNumberContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCodeText: {
    fontSize: 26,
    marginRight: 8,
    color: TERTIARY_COLOR,
    fontFamily: 'Montserrat',
    fontWeight: '300',
  },
  phoneNumberInput: {
    borderBottomColor: BLACK,
    borderBottomWidth: 2,
    flex: 0.9,
    fontSize: 26,
    color: TERTIARY_COLOR,
    fontFamily: 'Montserrat',
    fontWeight: '300',
    letterSpacing: 2,
    paddingLeft: 8,
  },
});

export default {
  commonStyles,
  phoneNumberStepStyles,
};
