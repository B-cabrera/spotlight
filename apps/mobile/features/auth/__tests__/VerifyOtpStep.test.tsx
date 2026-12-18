import { Keyboard } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useVerifyOtpMutation } from '@/fetcher/mutations/useVerifyOtpMutation';
import { VerifyOtpStep } from '../VerifyOtpStep';

jest.mock('@/fetcher/mutations/useVerifyOtpMutation');

const mutate = jest.fn();
const reset = jest.fn();
const mockMutation = (state: { error?: Error | null; isPending?: boolean } = {}) =>
  jest.mocked(useVerifyOtpMutation).mockReturnValue({
    mutate,
    reset,
    error: null,
    isPending: false,
    ...state,
  } as unknown as ReturnType<typeof useVerifyOtpMutation>);

const enterCode = (code: string) =>
  fireEvent.changeText(screen.getByLabelText('Verification code'), code);
const nextButton = () => screen.getByRole('button', { name: 'Next' });

describe('VerifyOtpStep', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMutation();
  });

  it('shows each digit and enables Next once the code is complete', () => {
    render(<VerifyOtpStep phoneNumber="12025550123" next={jest.fn()} />);
    expect(nextButton()).toBeDisabled();

    enterCode('12345');
    expect(screen.getByText('5')).toBeOnTheScreen();
    expect(nextButton()).toBeDisabled();

    enterCode('123456');
    expect(nextButton()).toBeEnabled();
  });

  it('ignores anything but digits', () => {
    render(<VerifyOtpStep phoneNumber="12025550123" next={jest.fn()} />);

    enterCode('12a3-4');

    expect(screen.getByLabelText('Verification code')).toHaveDisplayValue('1234');
  });

  it('verifies the code and moves on', () => {
    const next = jest.fn();
    mutate.mockImplementation((_variables, options) => options.onSuccess());
    render(<VerifyOtpStep phoneNumber="12025550123" next={next} />);

    enterCode('123456');
    fireEvent.press(nextButton());

    expect(mutate).toHaveBeenCalledWith(
      { phoneNumber: '12025550123', code: '123456' },
      expect.anything(),
    );
    expect(next).toHaveBeenCalled();
  });

  it('shows the error message and clears it when the code changes', () => {
    mockMutation({
      error: new Error('That code is wrong or has expired. Check it or go back to get a new one.'),
    });
    render(<VerifyOtpStep phoneNumber="12025550123" next={jest.fn()} />);

    expect(
      screen.getByText('That code is wrong or has expired. Check it or go back to get a new one.'),
    ).toBeOnTheScreen();

    enterCode('1');
    expect(reset).toHaveBeenCalled();
  });

  it('closes the keyboard when tapping outside the code', () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    render(<VerifyOtpStep phoneNumber="12025550123" next={jest.fn()} />);

    fireEvent.press(screen.getByTestId('dismiss-keyboard'));

    expect(dismiss).toHaveBeenCalled();
  });
});
