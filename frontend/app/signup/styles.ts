import { StyleSheet } from 'react-native';
import { BLACK, PRIMARY_COLOR, TERTIARY_COLOR } from '../../globalStyles';
import { Theme } from 'react-native-otp-entry';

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

const verifyStepStyles = StyleSheet.create({
  inputView: {
    display: 'flex',
    width: '100%',
    gap: '30%',
  },
  nextButtonStyle: {
    width: '90%',
  },
  errorBannerStyle: {
    paddingHorizontal: 50,
  },
});
const otpInputStyle: Theme = {
  containerStyle: {
    paddingHorizontal: 20,
    alignSelf: 'center',
    width: undefined,
    gap: 9,
  },
  pinCodeContainerStyle: {
    width: 50,
    height: 54,
    borderWidth: 0,
    backgroundColor: BLACK,
    borderRadius: 5,
  },
  pinCodeTextStyle: {
    fontSize: 15,
    color: 'white',
    fontFamily: 'Montserrat',
    fontWeight: 600,
  },
  filledPinCodeContainerStyle: {
    backgroundColor: '#424242',
  },
  focusStickStyle: {
    backgroundColor: PRIMARY_COLOR,
  },
};

export default {
  commonStyles,
  phoneNumberStepStyles,
  verifyStepStyles,
  otpInputStyle,
};
