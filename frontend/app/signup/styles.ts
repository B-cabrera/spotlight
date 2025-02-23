import { StyleSheet } from 'react-native';
import { BLACK, TERTIARY_COLOR } from '../../globalStyles';

export const phoneNumberStepStyles = StyleSheet.create({
  container: {
    flex: 0.4,
    gap: 48,
  },
  welcomeText: {
    fontSize: 32,
    letterSpacing: 2,
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
    fontWeight: '600',
  },
  instructionText: {
    fontSize: 13,
    letterSpacing: 2,
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
    fontWeight: '400',
  },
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
  buttonStyle: {
    width: '100%',
  },
  buttonTextStyle: {
    textAlign: 'center',
  },
});
