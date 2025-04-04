import { StyleSheet } from 'react-native';
import { TERTIARY_COLOR } from '../../../globalStyles';

const styles = StyleSheet.create({
  numberStyle: {
    fontFamily: 'Montserrat',
    fontWeight: 900,
    color: TERTIARY_COLOR,
    fontSize: 16,
  },
  numberDescriptionStyle: {
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
  },
  buttonStyle: {
    width: '85%',
    backgroundColor: 'transparent',
    borderWidth: 2,
    paddingVertical: 5,
    borderColor: TERTIARY_COLOR,
  },
  numbersContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  usernameContainer: {
    display: 'flex',
    justifyContent: 'center',
  },
  usernameTextStyle: {
    fontFamily: 'Montserrat',
    color: TERTIARY_COLOR,
    fontSize: 20,
    textAlign: 'center',
  },
  rootView: {
    display: 'flex',
  },
  infoContainer: {
    display: 'flex',
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  individualNumberContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  },
});

export default styles;
