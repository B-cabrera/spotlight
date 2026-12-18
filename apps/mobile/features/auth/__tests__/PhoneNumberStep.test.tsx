import { Keyboard } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PhoneNumberStep } from '../PhoneNumberStep';

const renderStep = (props: Partial<React.ComponentProps<typeof PhoneNumberStep>> = {}) => {
  const onSubmit = jest.fn();
  const onEdit = jest.fn();
  render(
    <PhoneNumberStep
      title="Welcome"
      description="Enter your number"
      onSubmit={onSubmit}
      onEdit={onEdit}
      isPending={false}
      error={null}
      {...props}
    />,
  );
  return { onSubmit, onEdit };
};

const typeNumber = (text: string) =>
  fireEvent.changeText(screen.getByLabelText('Phone number'), text);
const nextButton = () => screen.getByRole('button', { name: 'Next' });

describe('PhoneNumberStep', () => {
  it('formats the number as it is typed', () => {
    renderStep();

    typeNumber('202555');

    expect(screen.getByLabelText('Phone number')).toHaveDisplayValue('202-555');
  });

  it('enables Next only once the number has 10 digits', () => {
    renderStep();
    expect(nextButton()).toBeDisabled();

    typeNumber('202555012');
    expect(nextButton()).toBeDisabled();

    typeNumber('2025550123');
    expect(nextButton()).toBeEnabled();
  });

  it('keeps Next disabled while sending', () => {
    renderStep({ isPending: true, defaultPhoneNumber: '12025550123' });

    expect(nextButton()).toBeDisabled();
  });

  it('submits the number in the API format', () => {
    const { onSubmit } = renderStep();

    typeNumber('202-555-0123');
    fireEvent.press(nextButton());

    expect(onSubmit).toHaveBeenCalledWith('12025550123');
  });

  it('shows an error and does not submit an invalid number', () => {
    const { onSubmit } = renderStep();

    typeNumber('0000000000');
    fireEvent.press(nextButton());

    expect(screen.getByText('Invalid phone number.')).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();

    typeNumber('000000000');
    expect(screen.queryByText('Invalid phone number.')).not.toBeOnTheScreen();
  });

  it('shows the submit error and clears it on edit', () => {
    const { onEdit } = renderStep({
      error: new Error('No account uses this phone number. Sign up instead.'),
    });

    expect(
      screen.getByText('No account uses this phone number. Sign up instead.'),
    ).toBeOnTheScreen();

    typeNumber('2');
    expect(onEdit).toHaveBeenCalled();
  });

  it('starts from a previous number', () => {
    renderStep({ defaultPhoneNumber: '12025550123' });

    expect(screen.getByLabelText('Phone number')).toHaveDisplayValue('202-555-0123');
  });

  it('closes the keyboard when tapping outside the input', () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    renderStep();

    fireEvent.press(screen.getByTestId('dismiss-keyboard'));

    expect(dismiss).toHaveBeenCalled();
  });
});
