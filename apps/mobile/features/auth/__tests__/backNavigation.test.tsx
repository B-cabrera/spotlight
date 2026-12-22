import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useLoginMutation } from '@/fetcher/mutations/useLoginMutation';
import { useSignUpWithPhoneNumberMutation } from '@/fetcher/mutations/useSignUpWithPhoneNumberMutation';
import { useVerifyOtpMutation } from '@/fetcher/mutations/useVerifyOtpMutation';
import { LoginScreen } from '../LoginScreen';
import SignUpScreen from '@/app/signup';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock('@/auth/AuthProvider', () => ({ useAuth: () => ({ signIn: jest.fn() }) }));
jest.mock('@/fetcher/queries/useGenresQuery', () => ({
  useGenresQuery: () => ({ data: undefined, error: null, isLoading: false, refetch: jest.fn() }),
}));
jest.mock('@/fetcher/mutations/useLoginMutation');
jest.mock('@/fetcher/mutations/useSignUpWithPhoneNumberMutation');
jest.mock('@/fetcher/mutations/useVerifyOtpMutation');

/** A mutation whose mutate succeeds right away. */
const succeeding = () =>
  ({
    mutate: (_variables: unknown, options?: { onSuccess?: () => void }) => options?.onSuccess?.(),
    reset: jest.fn(),
    error: null,
    isPending: false,
  }) as never;

const goToCodeStep = () => {
  fireEvent.changeText(screen.getByLabelText('Phone number'), '2025550123');
  fireEvent.press(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByText('Enter Code')).toBeOnTheScreen();
};
const pressBack = () => fireEvent.press(screen.getByRole('button', { name: 'Back' }));

describe.each([
  ['login', LoginScreen],
  ['signup', SignUpScreen],
])('Back in %s', (_name, Flow) => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useLoginMutation).mockReturnValue(succeeding());
    jest.mocked(useSignUpWithPhoneNumberMutation).mockReturnValue(succeeding());
    jest.mocked(useVerifyOtpMutation).mockReturnValue(succeeding());
  });

  it('goes from the code step back to the phone step, keeping the number', () => {
    render(<Flow />);
    goToCodeStep();

    pressBack();

    expect(screen.queryByText('Enter Code')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('Phone number')).toHaveDisplayValue('202-555-0123');
    expect(router.back).not.toHaveBeenCalled();
  });

  it('leaves the flow from the phone step', () => {
    render(<Flow />);

    pressBack();

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
