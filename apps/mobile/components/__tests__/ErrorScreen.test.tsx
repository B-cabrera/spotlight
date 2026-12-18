import { fireEvent, render, screen } from '@testing-library/react-native';
import { ErrorScreen } from '@/components/ErrorScreen';

describe('ErrorScreen', () => {
  it('shows the error and retries', () => {
    const retry = jest.fn();
    render(
      <ErrorScreen
        retryable
        titleText="Oops"
        error={new Error('Network down')}
        retryFn={retry}
        retryButtonText="Try again"
      />,
    );

    expect(screen.getByText('Oops')).toBeOnTheScreen();
    expect(screen.getByText('Network down')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('has no retry button when not retryable', () => {
    render(<ErrorScreen retryable={false} titleText="Oops" error={new Error('Gone')} />);

    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});
