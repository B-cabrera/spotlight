import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Banner } from '@/components/Banner';

describe('Banner', () => {
  it('shows its text with an icon by default', () => {
    render(<Banner type="error" text="Could not save" />);

    expect(screen.getByText('Could not save')).toBeOnTheScreen();
    expect(screen.UNSAFE_getAllByType(Text)).toHaveLength(2);
  });

  it('hides the icon when withIcon is false', () => {
    render(<Banner type="info" text="Heads up" withIcon={false} />);

    expect(screen.getByText('Heads up')).toBeOnTheScreen();
    expect(screen.UNSAFE_getAllByType(Text)).toHaveLength(1);
  });
});
